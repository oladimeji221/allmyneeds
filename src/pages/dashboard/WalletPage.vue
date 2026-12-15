<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, Lock, Copy, Check, CreditCard, Landmark, Loader2, CheckCircle2, Search, Gift } from 'lucide-vue-next'
import { naira } from '@/lib/format'
import { useWalletStore } from '@/stores/wallet'
import { useAuthStore } from '@/stores/auth'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import TransactionRow from '@/components/dashboard/TransactionRow.vue'
import ReceiptModal from '@/components/dashboard/ReceiptModal.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { TX_META } from '@/components/dashboard/txMeta'

const wallet = useWalletStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

// ---- Filters ----
const tabs = [
  { key: 'all', label: 'All', fn: () => true },
  { key: 'in', label: 'Money in', fn: (t) => t.amount > 0 },
  { key: 'out', label: 'Money out', fn: (t) => t.amount < 0 },
  { key: 'bills', label: 'Bills', fn: (t) => ['airtime', 'data', 'electricity', 'tv'].includes(t.type) },
  { key: 'bookings', label: 'Bookings', fn: (t) => t.type === 'booking' },
]
const tab = ref('all')
const q = ref('')
const list = computed(() => {
  const s = q.value.trim().toLowerCase()
  return wallet.transactions.filter(tabs.find((t) => t.key === tab.value).fn).filter((t) => !s || `${t.title} ${t.meta} ${t.id}`.toLowerCase().includes(s))
})

// Spending by category (successful outflows only)
const breakdown = computed(() => {
  const totals = {}
  for (const t of wallet.transactions) if (t.amount < 0 && t.status !== 'failed') totals[t.type] = (totals[t.type] ?? 0) - t.amount
  const sum = Object.values(totals).reduce((a, b) => a + b, 0) || 1
  return Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([type, v]) => ({ type, v, pct: (v / sum) * 100 }))
})
const barColor = { booking: 'bg-brand-500', tv: 'bg-violet-500', electricity: 'bg-yellow-400', data: 'bg-sky-500', airtime: 'bg-amber-500' }
const cashback = computed(() => wallet.transactions.filter((t) => t.type === 'cashback').reduce((s, t) => s + t.amount, 0))

// ---- Receipt ----
const receipt = ref(null)
const receiptOpen = ref(false)
const openReceipt = (tx) => { receipt.value = tx; receiptOpen.value = true }

// ---- Fund wallet ----
const fundOpen = ref(false)
const method = ref('transfer')
const amount = ref(5000)
const funding = ref(false)
const funded = ref(null)
const copied = ref(false)
const account = { bank: 'Moniepoint MFB', number: '6014 328 905', name: computed(() => `AllMyNeeds / ${auth.user?.name}`) }

// Watch rather than onMounted, so the sidebar's "Fund wallet" link works while already on this page.
watch(() => route.query.fund, (v) => {
  if (v) { fundOpen.value = true; router.replace({ query: {} }) }
}, { immediate: true })
function copyAcct() {
  navigator.clipboard?.writeText(account.number.replace(/\s/g, ''))
  copied.value = true
  setTimeout(() => (copied.value = false), 1500)
}
async function payCard() {
  if (amount.value < 100) return
  funding.value = true
  funded.value = await wallet.fund(Number(amount.value))
  funding.value = false
}
function closeFund() {
  fundOpen.value = false
  funded.value = null
}
</script>

<template>
  <div>
    <DashTitle title="Wallet" subtitle="Fund once, then pay for bookings and bills in a tap." />

    <div class="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <!-- Balance card -->
      <div class="relative overflow-hidden rounded-3xl bg-brand-900 p-6 text-white sm:p-8">
        <div class="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-[radial-gradient(closest-side,var(--color-brand-500),transparent)] opacity-80" />
        <div class="relative">
          <p class="text-sm text-brand-300">Available balance</p>
          <p class="mt-1 text-4xl font-extrabold tracking-tight tabular">{{ naira(wallet.balance) }}</p>
          <div class="mt-6 flex flex-wrap gap-6 text-sm">
            <div><p class="flex items-center gap-1.5 text-brand-300"><Lock class="size-3.5" /> In escrow</p><p class="mt-0.5 font-semibold tabular">{{ naira(wallet.escrow) }}</p></div>
            <div><p class="flex items-center gap-1.5 text-brand-300"><Gift class="size-3.5" /> Cashback earned</p><p class="mt-0.5 font-semibold tabular">{{ naira(cashback) }}</p></div>
          </div>
          <div class="mt-8 flex flex-wrap gap-2">
            <button class="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-brand-900 hover:bg-brand-50" @click="fundOpen = true"><Plus class="size-4" /> Fund wallet</button>
            <RouterLink to="/dashboard/bills/airtime" class="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 px-5 text-sm font-semibold hover:bg-white/20">Pay a bill</RouterLink>
          </div>
        </div>
      </div>

      <!-- Spending breakdown -->
      <div class="card p-6">
        <h2 class="font-semibold">Where your money goes</h2>
        <div class="mt-4 flex h-3 overflow-hidden rounded-full bg-canvas">
          <span v-for="b in breakdown" :key="b.type" :class="barColor[b.type]" :style="{ width: b.pct + '%' }" />
        </div>
        <ul class="mt-5 space-y-3">
          <li v-for="b in breakdown" :key="b.type" class="flex items-center gap-3 text-sm">
            <span class="size-2.5 rounded-full" :class="barColor[b.type]" />
            <span class="flex-1 text-ink-soft">{{ TX_META[b.type].label }}</span>
            <span class="text-xs text-muted tabular">{{ b.pct.toFixed(0) }}%</span>
            <span class="w-24 text-right font-semibold tabular">{{ naira(b.v) }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Transactions -->
    <section class="card mt-6 p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex gap-1 overflow-x-auto rounded-xl bg-canvas p-1">
          <button v-for="t in tabs" :key="t.key" class="rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition" :class="tab === t.key ? 'bg-white text-ink shadow-sm' : 'text-ink-soft'" @click="tab = t.key">{{ t.label }}</button>
        </div>
        <label class="relative w-full sm:w-64">
          <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input v-model="q" type="search" placeholder="Search reference, number…" class="input h-10 py-0 pl-9" />
        </label>
      </div>
      <div class="mt-3">
        <TransactionRow v-for="t in list" :key="t.id" :tx="t" @open="openReceipt" />
        <p v-if="!list.length" class="py-10 text-center text-sm text-muted">No transactions found.</p>
      </div>
    </section>

    <ReceiptModal v-model="receiptOpen" :tx="receipt" />

    <!-- Fund modal -->
    <AppModal v-model="fundOpen" title="Fund your wallet" @update:model-value="(v) => !v && closeFund()">
      <div v-if="funded" class="p-8 text-center">
        <CheckCircle2 class="mx-auto size-14 text-mint-500" />
        <p class="mt-4 text-xl font-bold tabular">{{ naira(funded.amount) }} added</p>
        <p class="mt-1 text-sm text-ink-soft">New balance: <b class="tabular">{{ naira(wallet.balance) }}</b></p>
        <AppButton class="mt-6" @click="closeFund">Done</AppButton>
      </div>
      <div v-else class="p-5">
        <div class="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-1">
          <button v-for="m in [{ k: 'transfer', l: 'Bank transfer', i: Landmark }, { k: 'card', l: 'Debit card', i: CreditCard }]" :key="m.k" class="flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold" :class="method === m.k ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-soft'" @click="method = m.k">
            <component :is="m.i" class="size-4" />{{ m.l }}
          </button>
        </div>

        <div v-if="method === 'transfer'" class="mt-5">
          <p class="text-sm text-ink-soft">Transfer any amount to your personal account below. Your wallet updates automatically, usually within a minute.</p>
          <div class="mt-4 rounded-2xl border border-line p-4">
            <p class="text-xs text-muted">{{ account.bank }}</p>
            <div class="mt-1 flex items-center justify-between">
              <p class="text-2xl font-bold tracking-wider tabular">{{ account.number }}</p>
              <button class="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700" @click="copyAcct">
                <component :is="copied ? Check : Copy" class="size-3.5" />{{ copied ? 'Copied' : 'Copy' }}
              </button>
            </div>
            <p class="mt-1 text-sm text-ink-soft">{{ account.name.value }}</p>
          </div>
          <p class="mt-3 text-xs text-muted">Transfers are free. Funds from transfers are typically credited within 1–5 minutes.</p>
        </div>

        <form v-else class="mt-5" @submit.prevent="payCard">
          <label class="label" for="amt">Amount</label>
          <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft">₦</span><input id="amt" v-model.number="amount" type="number" min="100" step="100" class="input pl-8 text-lg font-semibold tabular" /></div>
          <div class="mt-3 grid grid-cols-4 gap-2">
            <button v-for="a in [2000, 5000, 10000, 20000]" :key="a" type="button" class="rounded-lg border py-2 text-xs font-semibold tabular" :class="amount === a ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft'" @click="amount = a">{{ naira(a) }}</button>
          </div>
          <p class="mt-4 flex justify-between text-sm text-ink-soft"><span>Card processing fee (1.5%)</span><span class="tabular">{{ naira(Math.min(Math.round(amount * 0.015), 2000)) }}</span></p>
          <AppButton type="submit" block size="lg" class="mt-5" :disabled="funding || amount < 100">
            <Loader2 v-if="funding" class="size-4 animate-spin" />{{ funding ? 'Processing…' : `Pay ${naira(amount + Math.min(Math.round(amount * 0.015), 2000))}` }}
          </AppButton>
          <p class="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted"><Lock class="size-3.5" /> Encrypted, PCI-DSS compliant checkout</p>
        </form>
      </div>
    </AppModal>
  </div>
</template>
