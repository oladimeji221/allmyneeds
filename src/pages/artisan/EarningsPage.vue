<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Banknote, Lock, ArrowUpRight, CalendarDays, Landmark, Loader2, CheckCircle2, Info } from 'lucide-vue-next'
import { CLIENTS, WEEKLY_EARNINGS } from '@/data/artisanAccount'
import { naira } from '@/lib/format'
import { useEarningsStore } from '@/stores/earnings'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'

const earnings = useEarningsStore()
const jobs = useArtisanJobsStore()
const route = useRoute()
const router = useRouter()

const completed = computed(() => jobs.jobs.filter((j) => j.status === 'completed'))
const monthTotal = WEEKLY_EARNINGS.slice(-4).reduce((a, b) => a + b, 0)
const max = Math.max(...WEEKLY_EARNINGS)
const tab = ref('payouts')

// ---- Withdraw ----
const open = ref(false)
const amount = ref(null)
const busy = ref(false)
const done = ref(null)
const error = ref('')
// Watch rather than onMounted, so the sidebar's "Withdraw" link works while already on this page.
watch(() => route.query.withdraw, (v) => {
  if (v) { open.value = true; router.replace({ query: {} }) }
}, { immediate: true })
const MIN = 1000
async function withdraw() {
  error.value = ''
  busy.value = true
  try { done.value = await earnings.withdraw(Number(amount.value)) } catch (e) { error.value = e.message }
  busy.value = false
}
function close() { open.value = false; done.value = null; amount.value = null }
const fmt = (iso) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <div>
    <DashTitle title="Earnings" subtitle="Get paid for every job through escrow. Withdraw any time.">
      <AppButton :disabled="earnings.available < MIN" @click="open = true"><ArrowUpRight class="size-4" /> Withdraw</AppButton>
    </DashTitle>

    <div class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard label="Available to withdraw" :value="naira(earnings.available)" hint="Instant to your bank" :icon="Banknote" tone="mint" />
      <StatCard label="Pending in escrow" :value="naira(earnings.inEscrow)" hint="After the 5% service fee" :icon="Lock" tone="violet" />
      <StatCard label="Last 4 weeks" :value="naira(monthTotal)" hint="Gross job value" :icon="CalendarDays" />
      <StatCard label="Withdrawn (90 days)" :value="naira(earnings.withdrawn)" :hint="`${earnings.payouts.length} payouts`" :icon="Landmark" tone="amber" />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
      <section class="card p-5">
        <div class="flex gap-1 rounded-xl bg-canvas p-1 sm:w-fit">
          <button v-for="t in [['payouts', 'Payouts'], ['jobs', 'Paid jobs']]" :key="t[0]" class="flex-1 whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-medium" :class="tab === t[0] ? 'bg-white shadow-sm' : 'text-ink-soft'" @click="tab = t[0]">{{ t[1] }}</button>
        </div>

        <table v-if="tab === 'payouts'" class="mt-4 w-full text-sm">
          <thead><tr class="text-left text-xs text-muted"><th class="py-2 font-medium">Reference</th><th class="font-medium">Date</th><th class="hidden font-medium sm:table-cell">To</th><th class="font-medium">Status</th><th class="text-right font-medium">Amount</th></tr></thead>
          <tbody class="divide-y divide-line">
            <tr v-for="p in earnings.payouts" :key="p.id">
              <td class="py-3 font-medium">{{ p.id }}</td>
              <td class="text-ink-soft">{{ fmt(p.date) }}</td>
              <td class="hidden text-ink-soft sm:table-cell">{{ p.bank }}</td>
              <td><StatusBadge :status="p.status" /></td>
              <td class="text-right font-semibold tabular">{{ naira(p.amount) }}</td>
            </tr>
          </tbody>
        </table>

        <table v-else class="mt-4 w-full text-sm">
          <thead><tr class="text-left text-xs text-muted"><th class="py-2 font-medium">Job</th><th class="hidden font-medium sm:table-cell">Client</th><th class="text-right font-medium">Price</th><th class="hidden text-right font-medium sm:table-cell">Fee</th><th class="text-right font-medium">You got</th></tr></thead>
          <tbody class="divide-y divide-line">
            <tr v-for="j in completed" :key="j.id" class="cursor-pointer hover:bg-canvas" @click="router.push(`/artisan/bookings/${j.id}`)">
              <td class="max-w-48 truncate py-3 font-medium">{{ j.service }}</td>
              <td class="hidden text-ink-soft sm:table-cell">{{ CLIENTS[j.clientId].name }}</td>
              <td class="text-right tabular">{{ naira(j.amount) }}</td>
              <td class="hidden text-right text-muted tabular sm:table-cell">−{{ naira(Math.round(j.amount * earnings.FEE_RATE)) }}</td>
              <td class="text-right font-semibold text-mint-600 tabular">{{ naira(Math.round(j.amount * (1 - earnings.FEE_RATE))) }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <aside class="space-y-6">
        <div class="card p-5">
          <h2 class="font-semibold">Weekly earnings</h2>
          <div class="mt-4 flex h-28 items-end gap-1">
            <span v-for="(v, i) in WEEKLY_EARNINGS" :key="i" class="flex-1 rounded-t" :class="i === 11 ? 'bg-brand-600' : 'bg-brand-200'" :style="{ height: (v / max) * 100 + '%' }" :title="naira(v)" />
          </div>
          <div class="mt-1.5 flex justify-between text-[11px] text-muted"><span>12 weeks ago</span><span>This week</span></div>
        </div>
        <div class="card p-5">
          <h2 class="font-semibold">Payout account</h2>
          <div class="mt-3 flex items-center gap-3 rounded-xl bg-canvas p-3">
            <span class="grid size-10 place-items-center rounded-lg bg-white text-brand-600"><Landmark class="size-5" /></span>
            <div class="text-sm"><p class="font-semibold">{{ earnings.bank.name }} •••• {{ earnings.bank.number.slice(-4) }}</p><p class="text-xs text-muted">{{ earnings.bank.holder }}</p></div>
          </div>
          <RouterLink to="/artisan/settings?tab=payout" class="mt-3 inline-block text-xs font-semibold text-brand-600 hover:underline">Change account</RouterLink>
        </div>
        <p class="flex gap-2 rounded-2xl bg-brand-50 p-4 text-xs text-brand-900"><Info class="size-4 shrink-0" /> Payments are released 72 hours after you mark a job complete, or as soon as the client approves.</p>
      </aside>
    </div>

    <AppModal v-model="open" title="Withdraw to bank" size="sm" @update:model-value="(v) => !v && close()">
      <div v-if="done" class="p-8 text-center">
        <CheckCircle2 class="mx-auto size-14 text-mint-500" />
        <p class="mt-4 text-xl font-bold tabular">{{ naira(done.amount) }} on its way</p>
        <p class="mt-1 text-sm text-ink-soft">To {{ done.bank }}. Usually arrives within minutes.</p>
        <AppButton class="mt-6" @click="close">Done</AppButton>
      </div>
      <form v-else class="p-5" @submit.prevent="withdraw">
        <p class="text-sm text-ink-soft">Available: <b class="text-ink tabular">{{ naira(earnings.available) }}</b></p>
        <label class="label mt-4" for="wd">Amount</label>
        <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft">₦</span><input id="wd" v-model.number="amount" type="number" :min="MIN" :max="earnings.available" class="input pl-8 text-lg font-semibold tabular" /></div>
        <div class="mt-3 grid grid-cols-3 gap-2">
          <button v-for="p in [25, 50, 100]" :key="p" type="button" class="rounded-lg border border-line py-2 text-xs font-semibold text-ink-soft hover:border-brand-300" @click="amount = Math.floor((earnings.available * p) / 100)">{{ p === 100 ? 'All' : p + '%' }}</button>
        </div>
        <div class="mt-4 flex items-center gap-3 rounded-xl border border-line p-3 text-sm">
          <Landmark class="size-5 text-brand-600" /><span class="flex-1">{{ earnings.bank.name }} •••• {{ earnings.bank.number.slice(-4) }}</span><span class="text-xs text-mint-600">Free</span>
        </div>
        <p v-if="error" class="mt-3 text-sm text-rose-600">{{ error }}</p>
        <AppButton type="submit" block size="lg" class="mt-5" :disabled="busy || !(amount >= MIN) || amount > earnings.available">
          <Loader2 v-if="busy" class="size-4 animate-spin" />{{ amount ? `Withdraw ${naira(amount)}` : 'Withdraw' }}
        </AppButton>
        <p class="mt-2 text-center text-xs text-muted">Minimum {{ naira(MIN) }}</p>
      </form>
    </AppModal>
  </div>
</template>
