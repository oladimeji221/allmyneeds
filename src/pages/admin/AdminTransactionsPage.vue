<script setup>
import { ref, computed, watch } from 'vue'
import { Search, Download, X, RotateCw, Undo2, Copy, Check } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { useQueryFilters } from '@/lib/useQueryFilters'
import { downloadCsv } from '@/lib/csv'
import { naira, dateTime } from '@/lib/format'
import { TX_TYPES, describeTx } from '@/components/admin/txTypes'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import DataTable from '@/components/admin/DataTable.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import SideSheet from '@/components/admin/SideSheet.vue'
import UserCell from '@/components/admin/UserCell.vue'
import ReasonModal from '@/components/admin/ReasonModal.vue'

const admin = useAdminStore()
const { filters, reset } = useQueryFilters({ q: '', type: 'all', status: 'all', days: '30' })

const TYPE_TABS = [['all', 'All'], ['deposit', 'Deposits'], ['withdrawal', 'Withdrawals'], ['payment', 'Escrow'], ['airtime', 'Airtime'], ['data', 'Data'], ['electricity', 'Electricity'], ['tv', 'TV'], ['adjustment', 'Adjustments']]
const inRange = (t) => filters.days === 'all' || Date.now() - new Date(t.at) < Number(filters.days) * 86_400_000
const ranged = computed(() => admin.transactions.filter(inRange))
const typeTabs = computed(() => TYPE_TABS.map(([key, label]) => ({ key, label, count: key === 'all' ? ranged.value.length : ranged.value.filter((t) => t.type === key).length })))
// Status options depend on the type (escrow has its own life-cycle).
const statuses = computed(() => filters.type === 'payment' ? ['held', 'released', 'disputed', 'refunded'] : ['success', 'pending', 'failed', 'refunded'])

const rows = computed(() => {
  const q = filters.q.trim().toLowerCase()
  const qd = q.replace(/\s/g, '')
  return ranged.value.filter((t) => {
    if (filters.type !== 'all' && t.type !== filters.type) return false
    if (filters.status !== 'all' && t.status !== filters.status) return false
    if (!q) return true
    const u = admin.userById(t.userId)
    return t.id.toLowerCase().includes(q) || u?.name.toLowerCase().includes(q) || [t.phone, t.meter, t.smartcard, t.bookingId].some((v) => v && v.replace(/\s/g, '').toLowerCase().includes(qd))
  })
})
const summary = computed(() => {
  const r = rows.value
  const failed = r.filter((t) => t.status === 'failed').length
  return { count: r.length, volume: r.filter((t) => !['failed', 'refunded'].includes(t.status)).reduce((s, t) => s + t.amount, 0), revenue: r.reduce((s, t) => s + t.revenue, 0), success: r.length ? Math.round((1 - failed / r.length) * 1000) / 10 : 100 }
})
const filtered = computed(() => filters.q || filters.type !== 'all' || filters.status !== 'all' || filters.days !== '30')
watch(() => filters.type, () => { if (!statuses.value.includes(filters.status)) filters.status = 'all' })

const columns = [
  { key: 'id', label: 'Reference', sort: (t) => new Date(t.at).getTime() },
  { key: 'user', label: 'User', hide: 'md' },
  { key: 'details', label: 'Details', hide: 'lg' },
  { key: 'status', label: 'Status', hide: 'sm' },
  { key: 'amount', label: 'Amount', align: 'right', sort: true },
  { key: 'revenue', label: 'Our cut', align: 'right', hide: 'xl', sort: true },
]

// ---- detail sheet ----
const openId = ref(null)
const sheet = computed({ get: () => !!openId.value, set: (v) => { if (!v) openId.value = null } })
const tx = computed(() => openId.value && admin.txById(openId.value))
const who = computed(() => tx.value && admin.userById(tx.value.userId))
// Searching an exact reference (e.g. from the header search) opens it straight away.
watch(() => filters.q, (q) => { const hit = admin.txById(q?.trim().toUpperCase()); if (hit) openId.value = hit.id }, { immediate: true })

const fields = computed(() => {
  const t = tx.value
  if (!t) return []
  const f = [['Reference', t.id], ['Type', TX_TYPES[t.type].label], ['Date', dateTime(t.at)]]
  if (t.network) f.push(['Network', t.network], ['Phone', t.phone])
  if (t.plan) f.push(['Plan', `${t.provider ? t.provider + ' ' : ''}${t.plan}`])
  if (t.disco) f.push(['Disco', t.disco], ['Meter', t.meter], ['Token', t.token ?? 'Not issued yet'])
  if (t.smartcard) f.push(['Smartcard', t.smartcard])
  if (t.method) f.push(['Paid with', t.method])
  if (t.bank) f.push(['Destination', t.bank])
  if (t.bookingId) f.push(['Booking', t.bookingId], ['Service', t.service], ['Artisan', admin.userById(t.counterpartyId)?.name])
  if (t.artisanShare != null && t.artisanShare !== 100) f.push(['Split', `${t.artisanShare}% artisan / ${100 - t.artisanShare}% client`])
  if (t.reason) f.push(['Reason', t.reason], ['By', t.by])
  if (t.reviewedBy) f.push(['Reviewed by', t.reviewedBy])
  if (t.rejectReason) f.push(['Rejected because', t.rejectReason])
  if (t.refundReason) f.push(['Refund reason', t.refundReason])
  return f
})
const canRetry = computed(() => tx.value && ['airtime', 'data', 'electricity', 'tv'].includes(tx.value.type) && ['pending', 'failed'].includes(tx.value.status))
const canRefund = computed(() => tx.value && ['airtime', 'data', 'electricity', 'tv'].includes(tx.value.type) && ['success', 'pending', 'failed'].includes(tx.value.status))
const retrying = ref(false)
async function retry() { retrying.value = true; await admin.retryTransaction(tx.value.id); retrying.value = false }
const refundOpen = ref(false)
const copied = ref(false)
function copyRef() { navigator.clipboard?.writeText(tx.value.id); copied.value = true; setTimeout(() => (copied.value = false), 1500) }

function exportCsv() {
  downloadCsv(`allmyneeds-transactions-${filters.type}-${new Date().toISOString().slice(0, 10)}.csv`, [
    ['Reference', (t) => t.id], ['Date', (t) => t.at], ['Type', (t) => TX_TYPES[t.type].label], ['User', (t) => admin.userById(t.userId)?.name],
    ['Details', (t) => describeTx(t, admin.userById)], ['Status', (t) => t.status], ['Amount (NGN)', (t) => t.amount], ['Revenue (NGN)', (t) => t.revenue],
  ], rows.value)
}
</script>

<template>
  <div>
    <DashTitle title="Transactions" subtitle="Every naira that moves through AllMyNeeds: wallets, escrow and bills.">
      <select v-model="filters.days" class="input !h-9 !w-auto !text-sm" aria-label="Date range">
        <option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="60">Last 60 days</option><option value="all">All time</option>
      </select>
      <AppButton variant="secondary" size="sm" @click="exportCsv"><Download class="size-4" /> Export CSV</AppButton>
    </DashTitle>

    <div class="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div class="card p-4"><p class="text-xs text-muted">Transactions</p><p class="mt-1 text-lg font-bold tabular">{{ summary.count.toLocaleString() }}</p></div>
      <div class="card p-4"><p class="text-xs text-muted">Volume</p><p class="mt-1 text-lg font-bold tabular">{{ naira(summary.volume) }}</p></div>
      <div class="card p-4"><p class="text-xs text-muted">Our revenue</p><p class="mt-1 text-lg font-bold tabular">{{ naira(summary.revenue) }}</p></div>
      <div class="card p-4"><p class="text-xs text-muted">Success rate</p><p class="mt-1 text-lg font-bold tabular" :class="summary.success < 95 && 'text-amber-700'">{{ summary.success }}%</p></div>
    </div>

    <div class="card">
      <div class="space-y-3 border-b border-line p-4">
        <SegTabs v-model="filters.type" :tabs="typeTabs" />
        <div class="flex flex-wrap gap-2">
          <label class="relative min-w-0 flex-1 sm:max-w-sm">
            <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input v-model.trim="filters.q" type="search" placeholder="Reference, name, phone, meter…" class="input !h-10 !pl-9" aria-label="Search transactions" />
          </label>
          <select v-model="filters.status" class="input !h-10 !w-auto" aria-label="Status">
            <option value="all">Any status</option>
            <option v-for="s in statuses" :key="s" :value="s">{{ s[0].toUpperCase() + s.slice(1) }}</option>
          </select>
          <button v-if="filtered" class="inline-flex h-10 items-center gap-1 rounded-xl px-3 text-sm text-ink-soft hover:bg-canvas" @click="reset"><X class="size-4" /> Clear</button>
        </div>
      </div>

      <DataTable :columns="columns" :rows="rows" clickable initial-sort="id" :page-size="15" :reset-key="JSON.stringify(filters)" @row-click="(t) => (openId = t.id)">
        <template #id="{ row }">
          <div class="flex items-center gap-3">
            <span class="grid size-9 shrink-0 place-items-center rounded-xl" :class="TX_TYPES[row.type].tone"><component :is="TX_TYPES[row.type].icon" class="size-4" /></span>
            <div class="min-w-0"><p class="font-mono text-xs font-semibold">{{ row.id }}</p><p class="text-xs whitespace-nowrap text-muted">{{ dateTime(row.at) }}</p></div>
          </div>
        </template>
        <template #user="{ row }"><UserCell :user="admin.userById(row.userId)" :sub="TX_TYPES[row.type].label" /></template>
        <template #details="{ row }"><span class="line-clamp-1 max-w-64 text-ink-soft">{{ describeTx(row, admin.userById) }}</span></template>
        <template #status="{ row }"><StatusBadge set="admin" :status="row.status" /></template>
        <template #amount="{ row }"><span class="font-semibold tabular" :class="['failed', 'refunded'].includes(row.status) && 'text-muted line-through decoration-1'">{{ naira(row.amount) }}</span></template>
        <template #revenue="{ row }"><span class="tabular" :class="row.revenue ? 'text-mint-600' : 'text-muted'">{{ row.revenue ? naira(row.revenue) : '—' }}</span></template>
        <template #empty><p class="font-medium">No transactions match</p><p class="mt-1 text-sm text-muted">Widen the date range or clear the filters.</p></template>
      </DataTable>
    </div>

    <SideSheet v-model="sheet" :title="tx ? `${naira(tx.amount)} · ${TX_TYPES[tx.type].label}` : ''" :subtitle="tx?.id">
      <template v-if="tx">
        <div class="flex items-center justify-between border-b border-line px-5 py-4">
          <StatusBadge set="admin" :status="tx.status" />
          <button class="inline-flex items-center gap-1.5 text-xs text-ink-soft hover:text-ink" @click="copyRef"><component :is="copied ? Check : Copy" class="size-3.5" /> {{ copied ? 'Copied' : 'Copy reference' }}</button>
        </div>
        <div class="border-b border-line px-5 py-4"><UserCell :user="who" :sub="`${who.role === 'artisan' ? 'Artisan' : 'Client'} · wallet ${naira(who.balance)}`" /></div>
        <dl class="divide-y divide-line px-5">
          <div v-for="[k, v] in fields" :key="k" class="flex justify-between gap-4 py-3 text-sm">
            <dt class="text-muted">{{ k }}</dt><dd class="text-right font-medium break-all" :class="k === 'Token' && 'font-mono'">{{ v }}</dd>
          </div>
          <div class="flex justify-between py-3 text-sm"><dt class="text-muted">Revenue to AllMyNeeds</dt><dd class="font-semibold text-mint-600 tabular">{{ naira(tx.revenue) }}</dd></div>
        </dl>
        <p v-if="tx.risk" class="mx-5 mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{{ tx.risk }}</p>
      </template>
      <template v-if="tx" #footer>
        <div class="flex flex-wrap justify-end gap-2">
          <AppButton v-if="tx.disputeId" variant="secondary" size="sm" :to="`/admin/disputes?id=${tx.disputeId}`">Open dispute</AppButton>
          <AppButton v-if="tx.type === 'withdrawal' && tx.status === 'pending'" size="sm" to="/admin/withdrawals">Review in withdrawals</AppButton>
          <AppButton v-if="canRefund" variant="secondary" size="sm" @click="refundOpen = true"><Undo2 class="size-4" /> Refund to wallet</AppButton>
          <AppButton v-if="canRetry" size="sm" :disabled="retrying" @click="retry"><RotateCw class="size-4" :class="retrying && 'animate-spin'" /> {{ retrying ? 'Retrying…' : 'Retry with provider' }}</AppButton>
          <span v-if="!canRefund && !canRetry && !tx.disputeId && !(tx.type === 'withdrawal' && tx.status === 'pending')" class="text-sm text-muted">No actions for this transaction.</span>
        </div>
      </template>
    </SideSheet>

    <ReasonModal v-if="tx" v-model="refundOpen" title="Refund to wallet" confirm-label="Refund" danger
      :description="`${naira(tx.amount)} goes back to ${who?.name}’s wallet and our commission is reversed.`"
      :presets="['Token not delivered', 'Wrong number', 'Duplicate charge', 'Provider outage']"
      :action="(r) => admin.refundTransaction(tx.id, r)" />
  </div>
</template>
