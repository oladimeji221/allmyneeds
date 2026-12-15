<script setup>
import { ref, computed } from 'vue'
import { AlertTriangle, Check, X, Landmark, Info, CheckCircle2 } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { naira, timeAgo, dateTime } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import DataTable from '@/components/admin/DataTable.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import UserCell from '@/components/admin/UserCell.vue'
import ReasonModal from '@/components/admin/ReasonModal.vue'

const admin = useAdminStore()
const tab = ref('pending')
const history = computed(() => admin.transactions.filter((t) => t.type === 'withdrawal' && t.status !== 'pending'))
const tabs = computed(() => [
  { key: 'pending', label: 'Waiting for approval', count: admin.pendingWithdrawals.length },
  { key: 'history', label: 'History', count: history.value.length },
])
const queue = computed(() => [...admin.pendingWithdrawals].sort((a, b) => new Date(a.at) - new Date(b.at)))
const totalWaiting = computed(() => queue.value.reduce((s, t) => s + t.amount, 0))
const lowRisk = computed(() => queue.value.filter((t) => !t.risk))

// Context a reviewer needs: how established is this artisan, and does the amount fit their history?
function context(t) {
  const u = admin.userById(t.userId)
  const earned = admin.transactions.filter((x) => x.counterpartyId === u.id && x.status === 'released').reduce((s, x) => s + x.amount - x.revenue, 0)
  const ageDays = Math.round((Date.now() - new Date(u.joined)) / 86_400_000)
  return { u, earned, ageDays }
}

const busy = ref({})
async function approve(t) {
  busy.value[t.id] = true
  await admin.approveWithdrawal(t.id)
  busy.value[t.id] = false
}
const bulkBusy = ref(false)
async function approveLowRisk() {
  bulkBusy.value = true
  for (const t of lowRisk.value.slice()) await admin.approveWithdrawal(t.id)
  bulkBusy.value = false
}
const rejecting = ref(null)
const rejectOpen = computed({ get: () => !!rejecting.value, set: (v) => { if (!v) rejecting.value = null } })

const columns = [
  { key: 'id', label: 'Reference', sort: (t) => new Date(t.at).getTime() },
  { key: 'user', label: 'Artisan' },
  { key: 'bank', label: 'Account', hide: 'lg' },
  { key: 'status', label: 'Status', hide: 'sm' },
  { key: 'amount', label: 'Amount', align: 'right', sort: true },
]
</script>

<template>
  <div>
    <DashTitle title="Withdrawals" :subtitle="`Payouts under ${naira(admin.settings.autoApproveUnder)} are sent automatically. Larger ones wait here.`">
      <AppButton v-if="tab === 'pending' && lowRisk.length > 1" variant="success" size="sm" :disabled="bulkBusy" @click="approveLowRisk">
        <Check class="size-4" /> {{ bulkBusy ? 'Approving…' : `Approve ${lowRisk.length} without risk flags` }}
      </AppButton>
    </DashTitle>

    <SegTabs v-model="tab" :tabs="tabs" class="mb-4" />

    <template v-if="tab === 'pending'">
      <p v-if="queue.length" class="mb-4 flex items-center gap-2 text-sm text-ink-soft"><Info class="size-4 text-muted" /> {{ naira(totalWaiting) }} waiting across {{ queue.length }} requests. Oldest first.</p>

      <div class="space-y-3">
        <article v-for="t in queue" :key="t.id" class="card p-4 sm:p-5" :class="t.risk && 'ring-1 ring-amber-200'">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div class="min-w-0 lg:w-64">
              <UserCell :user="context(t).u" :sub="`Member ${context(t).ageDays} days · earned ${naira(context(t).earned)}`" />
            </div>
            <div class="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <div><p class="text-xs text-muted">Amount</p><p class="text-lg font-bold tabular">{{ naira(t.amount) }}</p></div>
              <div><p class="text-xs text-muted">To</p><p class="flex items-center gap-1.5 font-medium"><Landmark class="size-4 text-muted" /> {{ t.bank }}</p></div>
              <div><p class="text-xs text-muted">Requested</p><p class="font-medium">{{ timeAgo(t.at) }}</p></div>
              <div><p class="text-xs text-muted">Reference</p><p class="font-mono text-xs font-semibold">{{ t.id }}</p></div>
            </div>
            <div class="flex gap-2">
              <button class="inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" @click="rejecting = t"><X class="size-4" /> Reject</button>
              <AppButton variant="success" size="sm" class="!h-10" :disabled="busy[t.id] || bulkBusy" @click="approve(t)"><Check class="size-4" /> {{ busy[t.id] ? 'Sending…' : 'Approve' }}</AppButton>
            </div>
          </div>
          <p v-if="t.risk" class="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800"><AlertTriangle class="mt-0.5 size-4 shrink-0" /> {{ t.risk }}</p>
        </article>

        <div v-if="!queue.length" class="card flex flex-col items-center p-12 text-center">
          <CheckCircle2 class="size-10 text-mint-500" />
          <p class="mt-2 font-medium">No withdrawals waiting</p>
          <p class="text-sm text-muted">Every payout request has been handled.</p>
        </div>
      </div>
    </template>

    <div v-else class="card">
      <DataTable :columns="columns" :rows="history" initial-sort="id" :page-size="15">
        <template #id="{ row }"><p class="font-mono text-xs font-semibold">{{ row.id }}</p><p class="text-xs whitespace-nowrap text-muted">{{ dateTime(row.at) }}</p></template>
        <template #user="{ row }"><UserCell :user="admin.userById(row.userId)" :sub="row.reviewedBy ? `Approved by ${row.reviewedBy}` : 'Auto-approved'" /></template>
        <template #bank="{ row }"><span class="text-ink-soft">{{ row.bank }}</span></template>
        <template #status="{ row }"><StatusBadge set="admin" :status="row.status" /><p v-if="row.rejectReason" class="mt-1 max-w-48 truncate text-xs text-muted">{{ row.rejectReason }}</p></template>
        <template #amount="{ row }"><span class="font-semibold tabular">{{ naira(row.amount) }}</span></template>
      </DataTable>
    </div>

    <ReasonModal v-model="rejectOpen" title="Reject withdrawal" danger confirm-label="Reject & return funds"
      :description="rejecting ? `${naira(rejecting.amount)} goes back to ${admin.userById(rejecting.userId).name}’s balance. They’ll see your reason.` : ''"
      :presets="['Account name mismatch', 'Suspected fraud', 'Open dispute on recent job', 'Invalid account number']"
      :action="(r) => admin.rejectWithdrawal(rejecting.id, r)" />
  </div>
</template>
