<script setup>
import { ref, computed } from 'vue'
import { ArrowLeft, Mail, Phone, MapPin, CalendarDays, Ban, RotateCcw, SlidersHorizontal, ExternalLink, ShieldAlert, BadgeCheck, Star } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { naira, timeAgo, dateTime } from '@/lib/format'
import { categoryName } from '@/data/admin'
import { TX_TYPES, describeTx, signOf } from '@/components/admin/txTypes'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import DataTable from '@/components/admin/DataTable.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import ReasonModal from '@/components/admin/ReasonModal.vue'

const props = defineProps({ id: String })
const admin = useAdminStore()
const user = computed(() => admin.userById(props.id))
const txs = computed(() => admin.txForUser(props.id))
const ok = (t) => !['failed', 'refunded'].includes(t.status)

const stats = computed(() => {
  const mine = txs.value.filter((t) => t.userId === props.id && ok(t))
  const sum = (f) => mine.filter(f).reduce((s, t) => s + t.amount, 0)
  const earned = txs.value.filter((t) => t.counterpartyId === props.id && t.status === 'released').reduce((s, t) => s + t.amount - t.revenue, 0)
  return {
    spent: sum((t) => t.type === 'payment' || ['airtime', 'data', 'electricity', 'tv'].includes(t.type)),
    deposits: sum((t) => t.type === 'deposit'),
    withdrawn: sum((t) => t.type === 'withdrawal'),
    earned,
  }
})
const cases = computed(() => [
  ...admin.disputes.filter((d) => d.clientId === props.id || d.artisanId === props.id).map((d) => ({ id: d.id, kind: 'Dispute', title: `${d.service} · ${naira(d.amount)}`, status: d.status, at: d.openedAt, to: `/admin/disputes?id=${d.id}` })),
  ...admin.flags.filter((f) => f.subjectId === props.id || f.otherId === props.id || f.reporterId === props.id).map((f) => ({ id: f.id, kind: f.reporterId === props.id ? 'Reported by them' : 'Flag', title: `${f.reason} · ${f.title}`, status: f.status, at: f.at, to: `/admin/moderation?id=${f.id}` })),
])
const history = computed(() => admin.audit.filter((a) => user.value && a.target?.includes(user.value.name)))

const tab = ref('transactions')
const tabs = computed(() => [
  { key: 'transactions', label: 'Transactions', count: txs.value.length },
  { key: 'cases', label: 'Disputes & flags', count: cases.value.length },
  { key: 'history', label: 'Admin history', count: history.value.length },
])
const columns = [
  { key: 'type', label: 'Transaction' },
  { key: 'at', label: 'Date', hide: 'md', sort: (t) => new Date(t.at).getTime() },
  { key: 'status', label: 'Status', hide: 'sm' },
  { key: 'amount', label: 'Amount', align: 'right', sort: true },
]

// ---- actions ----
const suspendOpen = ref(false)
const reactivateOpen = ref(false)
const adjustOpen = ref(false)
const adj = ref({ direction: 'credit', amount: null, reason: '' })
const adjBusy = ref(false)
const adjError = ref('')
const adjDone = ref(null)
const openAdjust = () => { adj.value = { direction: 'credit', amount: null, reason: '' }; adjError.value = ''; adjDone.value = null; adjustOpen.value = true }
const newBalance = computed(() => user.value.balance + (adj.value.direction === 'credit' ? 1 : -1) * (Number(adj.value.amount) || 0))
async function submitAdjust() {
  adjError.value = ''
  if (!(adj.value.amount > 0)) return (adjError.value = 'Enter an amount.')
  if (adj.value.reason.trim().length < 5) return (adjError.value = 'Explain the adjustment. It’s shown on the user’s statement and in the audit log.')
  adjBusy.value = true
  try { adjDone.value = await admin.adjustBalance(props.id, (adj.value.direction === 'credit' ? 1 : -1) * Number(adj.value.amount), adj.value.reason.trim()) } catch (e) { adjError.value = e.message } finally { adjBusy.value = false }
}
</script>

<template>
  <div v-if="!user" class="card p-10 text-center">
    <p class="font-semibold">User not found</p>
    <RouterLink to="/admin/users" class="mt-2 inline-block text-sm text-brand-700 hover:underline">Back to users</RouterLink>
  </div>

  <div v-else>
    <RouterLink to="/admin/users" class="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft class="size-4" /> Users</RouterLink>

    <div v-if="user.status === 'suspended'" class="mt-4 flex items-start gap-3 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">
      <ShieldAlert class="mt-0.5 size-5 shrink-0" />
      <div class="flex-1"><p class="font-semibold">This account is suspended</p><p>{{ user.suspendedReason || 'No reason recorded.' }} They can’t sign in, pay or withdraw.</p></div>
    </div>

    <section class="card mt-4 p-5 sm:p-6">
      <div class="flex flex-col gap-5 lg:flex-row lg:items-start">
        <UserAvatar :name="user.name" size="lg" :verified="user.kyc === 'verified'" class="self-start" />
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-xl font-bold tracking-tight">{{ user.name }}</h1>
            <StatusBadge set="admin" :status="user.status" />
            <span class="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold capitalize text-ink-soft">{{ user.role }}<template v-if="user.category"> · {{ categoryName(user.category) }}</template></span>
          </div>
          <dl class="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-ink-soft sm:grid-cols-2">
            <div class="flex items-center gap-2"><Mail class="size-4 text-muted" /><dt class="sr-only">Email</dt><dd class="truncate">{{ user.email }}</dd></div>
            <div class="flex items-center gap-2"><Phone class="size-4 text-muted" /><dt class="sr-only">Phone</dt><dd>{{ user.phone }}</dd></div>
            <div class="flex items-center gap-2"><MapPin class="size-4 text-muted" /><dt class="sr-only">Location</dt><dd>{{ user.city }}, {{ user.state }}</dd></div>
            <div class="flex items-center gap-2"><CalendarDays class="size-4 text-muted" /><dt class="sr-only">Joined</dt><dd>Joined {{ new Date(user.joined).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) }} · active {{ timeAgo(user.lastActive).toLowerCase() }}</dd></div>
          </dl>
          <p class="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span class="text-muted">Verification:</span>
            <StatusBadge set="admin" :status="user.kyc" />
            <RouterLink v-if="user.kyc === 'pending'" to="/admin/verifications" class="font-medium text-brand-700 hover:underline">Review documents</RouterLink>
            <span v-if="user.kycNote" class="text-xs text-muted">{{ user.kycNote }}</span>
            <span v-if="user.rating" class="ml-2 inline-flex items-center gap-1 text-ink-soft"><Star class="size-4 fill-sun-400 text-sun-400" /> {{ user.rating }} · {{ user.jobsDone }} jobs</span>
          </p>
        </div>
        <div class="flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
          <AppButton variant="secondary" size="sm" @click="openAdjust"><SlidersHorizontal class="size-4" /> Adjust wallet</AppButton>
          <AppButton v-if="user.artisanId" variant="secondary" size="sm" :to="`/artisans/${user.artisanId}`"><ExternalLink class="size-4" /> Public profile</AppButton>
          <button v-if="user.status !== 'suspended'" class="inline-flex h-9 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" @click="suspendOpen = true"><Ban class="size-4" /> Suspend</button>
          <AppButton v-else variant="success" size="sm" @click="reactivateOpen = true"><RotateCcw class="size-4" /> Reactivate</AppButton>
        </div>
      </div>
    </section>

    <div class="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard label="Wallet balance" :value="naira(user.balance)" />
      <StatCard v-if="user.role === 'artisan'" label="Earned (after fees)" :value="naira(stats.earned)" tone="mint" />
      <StatCard v-else label="Spent on AllMyNeeds" :value="naira(stats.spent)" />
      <StatCard label="Deposits" :value="naira(stats.deposits)" />
      <StatCard label="Withdrawals" :value="naira(stats.withdrawn)" />
    </div>

    <section class="card mt-6">
      <div class="border-b border-line p-4"><SegTabs v-model="tab" :tabs="tabs" /></div>

      <DataTable v-if="tab === 'transactions'" :columns="columns" :rows="txs" initial-sort="at" :page-size="10">
        <template #type="{ row }">
          <RouterLink :to="{ path: '/admin/transactions', query: { q: row.id } }" class="flex items-center gap-3">
            <span class="grid size-9 shrink-0 place-items-center rounded-xl" :class="TX_TYPES[row.type].tone"><component :is="TX_TYPES[row.type].icon" class="size-4" /></span>
            <span class="min-w-0">
              <span class="block font-medium">{{ row.counterpartyId === id ? 'Payment received' : TX_TYPES[row.type].label }}</span>
              <span class="block truncate text-xs text-muted">{{ row.counterpartyId === id ? `${row.service} · from ${admin.userById(row.userId)?.name}` : describeTx(row, admin.userById) }}</span>
            </span>
          </RouterLink>
        </template>
        <template #at="{ row }"><span class="whitespace-nowrap text-ink-soft">{{ dateTime(row.at) }}</span></template>
        <template #status="{ row }"><StatusBadge set="admin" :status="row.status" /></template>
        <template #amount="{ row }">
          <span class="font-semibold tabular" :class="(row.counterpartyId === id || signOf(row) === '+') && 'text-mint-600'">{{ row.counterpartyId === id || signOf(row) === '+' ? '+' : '−' }}{{ naira(row.amount) }}</span>
        </template>
        <template #empty><p class="text-sm text-muted">No transactions yet.</p></template>
      </DataTable>

      <ul v-else-if="tab === 'cases'" class="divide-y divide-line">
        <li v-for="c in cases" :key="c.id">
          <RouterLink :to="c.to" class="flex items-center gap-4 px-5 py-4 hover:bg-canvas">
            <div class="min-w-0 flex-1"><p class="text-xs text-muted">{{ c.kind }} · {{ c.id }} · {{ timeAgo(c.at) }}</p><p class="truncate text-sm font-medium">{{ c.title }}</p></div>
            <StatusBadge set="admin" :status="c.status" />
          </RouterLink>
        </li>
        <li v-if="!cases.length" class="px-5 py-12 text-center text-sm text-muted">No disputes or flags involve this user.</li>
      </ul>

      <ul v-else class="divide-y divide-line">
        <li v-for="a in history" :key="a.id" class="flex gap-3 px-5 py-4">
          <UserAvatar :name="a.actor" size="sm" />
          <div class="text-sm"><p><span class="font-medium">{{ a.actor }}</span> · {{ a.action }}</p><p class="text-xs text-muted">{{ a.target }} · {{ dateTime(a.at) }}</p></div>
        </li>
        <li v-if="!history.length" class="px-5 py-12 text-center text-sm text-muted">No admin actions on this account yet.</li>
      </ul>
    </section>

    <ReasonModal v-model="suspendOpen" title="Suspend this account?" danger confirm-label="Suspend account"
      :description="`${user.name} won’t be able to sign in, pay, or withdraw. Money held in escrow stays put until disputes are settled.`"
      :presets="['Fraudulent activity', 'Paying outside escrow', 'Abusive behaviour', 'Chargebacks', 'Fake identity']"
      :action="(r) => admin.setUserStatus(user.id, 'suspended', r)" />
    <ReasonModal v-model="reactivateOpen" title="Reactivate this account?" confirm-label="Reactivate" :require-reason="false"
      :description="`${user.name} will be able to use AllMyNeeds again. They’ll get an email saying so.`"
      :action="(r) => admin.setUserStatus(user.id, 'active', r)" />

    <AppModal v-model="adjustOpen" title="Adjust wallet balance" size="sm">
      <div v-if="adjDone" class="p-6 text-center">
        <BadgeCheck class="mx-auto size-12 text-mint-500" />
        <p class="mt-3 font-semibold">{{ adjDone.direction === 'credit' ? 'Credited' : 'Debited' }} {{ naira(adjDone.amount) }}</p>
        <p class="mt-1 text-sm text-ink-soft">New balance {{ naira(user.balance) }} · ref {{ adjDone.id }}</p>
        <AppButton class="mt-5" block @click="adjustOpen = false">Done</AppButton>
      </div>
      <form v-else class="p-5" @submit.prevent="submitAdjust">
        <div class="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1">
          <button v-for="d in [['credit', 'Credit (+)'], ['debit', 'Debit (−)']]" :key="d[0]" type="button" class="rounded-lg py-2 text-sm font-medium" :class="adj.direction === d[0] ? 'bg-white shadow-sm' : 'text-ink-soft'" @click="adj.direction = d[0]">{{ d[1] }}</button>
        </div>
        <label class="label mt-4" for="adj-amt">Amount</label>
        <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">₦</span><input id="adj-amt" v-model.number="adj.amount" type="number" min="1" inputmode="numeric" class="input pl-8" /></div>
        <label class="label mt-4" for="adj-reason">Reason</label>
        <textarea id="adj-reason" v-model="adj.reason" rows="2" class="input resize-none" placeholder="e.g. Refund for failed electricity token ELE-…" />
        <p class="mt-3 flex justify-between rounded-xl bg-canvas px-4 py-3 text-sm"><span class="text-ink-soft">Balance after</span><span class="font-semibold tabular" :class="newBalance < 0 && 'text-rose-600'">{{ naira(newBalance) }}</span></p>
        <p v-if="adjError" class="mt-2 text-sm text-rose-600" role="alert">{{ adjError }}</p>
        <AppButton type="submit" block class="mt-4" :disabled="adjBusy">{{ adjBusy ? 'Saving…' : 'Apply adjustment' }}</AppButton>
        <p class="mt-2 text-center text-xs text-muted">Recorded in the audit log under your name.</p>
      </form>
    </AppModal>
  </div>
</template>
