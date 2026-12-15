<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { Smartphone, Wifi, Zap, Tv, Loader2, AlertCircle, BadgeCheck, Wallet, ShieldCheck, Gift } from 'lucide-vue-next'
import { NETWORKS, DATA_PLANS, DISCOS, TV_PROVIDERS } from '@/data/account'
import { naira } from '@/lib/format'
import { useWalletStore } from '@/stores/wallet'
import { useAuthStore } from '@/stores/auth'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import ReceiptModal from '@/components/dashboard/ReceiptModal.vue'
import TransactionRow from '@/components/dashboard/TransactionRow.vue'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({ type: { type: String, required: true } })
const wallet = useWalletStore()
const auth = useAuthStore()

const TYPES = {
  airtime: { title: 'Buy airtime', icon: Smartphone, sub: 'Instant top-up on any Nigerian network.' },
  data: { title: 'Buy data', icon: Wifi, sub: 'Affordable bundles, delivered in seconds.' },
  electricity: { title: 'Pay electricity', icon: Zap, sub: 'Prepaid tokens and postpaid bills for every DisCo.' },
  tv: { title: 'TV subscription', icon: Tv, sub: 'Renew DStv, GOtv and StarTimes without leaving home.' },
}
const meta = computed(() => TYPES[props.type])

// --- Form state (reset when switching bill type) ---
const blank = () => ({
  network: 'mtn', phone: auth.user?.phone?.replace(/\s/g, '') ?? '', amount: null, plan: null,
  disco: DISCOS[0], meterType: 'prepaid', meter: '', provider: 'dstv', smartcard: '',
})
const f = reactive(blank())
const customer = ref(null) // verified meter / smartcard owner
const verifying = ref(false)
const error = ref('')
watch(() => props.type, () => { Object.assign(f, blank()); customer.value = null; error.value = '' })

// Detect network from the number prefix so users rarely need to pick one.
const PREFIXES = {
  mtn: ['0803', '0806', '0703', '0706', '0704', '0813', '0816', '0810', '0814', '0903', '0906', '0913', '0916'],
  airtel: ['0802', '0808', '0708', '0701', '0812', '0902', '0901', '0904', '0907', '0912'],
  glo: ['0805', '0807', '0705', '0815', '0811', '0905', '0915'],
  '9mobile': ['0809', '0818', '0817', '0909', '0908'],
}
const normalisedPhone = computed(() => f.phone.replace(/\D/g, '').replace(/^234/, '0'))
watch(normalisedPhone, (p) => {
  const hit = Object.entries(PREFIXES).find(([, list]) => list.includes(p.slice(0, 4)))
  if (hit) f.network = hit[0]
}, { immediate: true })
const phoneValid = computed(() => /^0[789]\d{9}$/.test(normalisedPhone.value))

const plans = computed(() => DATA_PLANS[f.network] ?? [])
watch(() => f.network, () => (f.plan = null))
const provider = computed(() => TV_PROVIDERS.find((p) => p.key === f.provider))
watch(() => f.provider, () => { f.plan = null; customer.value = null })
watch(() => [f.meter, f.disco, f.meterType, f.smartcard], () => (customer.value = null))

async function verify() {
  error.value = ''
  const num = props.type === 'electricity' ? f.meter : f.smartcard
  if (num.replace(/\D/g, '').length < 10) return (error.value = 'Enter a valid number (at least 10 digits).')
  verifying.value = true
  // TODO(phase: API): GET /api/bills/{type}/verify
  await new Promise((r) => setTimeout(r, 900))
  verifying.value = false
  customer.value = props.type === 'electricity'
    ? { name: auth.user.name.toUpperCase(), address: '14 ALLEN AVENUE, IKEJA, LAGOS', extra: 'Band A · Min. vend ₦1,000' }
    : { name: auth.user.name.toUpperCase(), address: `Current plan: ${provider.value.plans[1][0]}`, extra: 'Due in 3 days' }
}

// --- Price & validation ---
const price = computed(() => {
  if (props.type === 'data') return plans.value.find((p) => p.id === f.plan)?.price ?? 0
  if (props.type === 'tv') return provider.value.plans.find((p) => p[0] === f.plan)?.[1] ?? 0
  return Number(f.amount) || 0
})
const limits = computed(() => (props.type === 'electricity' ? [1000, 500000] : [50, 50000]))
const ready = computed(() => {
  if (props.type === 'airtime') return phoneValid.value && price.value >= limits.value[0] && price.value <= limits.value[1]
  if (props.type === 'data') return phoneValid.value && !!f.plan
  if (props.type === 'electricity') return !!customer.value && phoneValid.value && price.value >= limits.value[0] && price.value <= limits.value[1]
  return !!customer.value && !!f.plan
})
const cashback = computed(() => Math.floor(price.value * 0.02))
const networkName = computed(() => NETWORKS.find((n) => n.key === f.network)?.name)

const summary = computed(() => ({
  airtime: [['Network', networkName.value], ['Phone number', normalisedPhone.value]],
  data: [['Network', networkName.value], ['Plan', plans.value.find((p) => p.id === f.plan) && `${plans.value.find((p) => p.id === f.plan).label} · ${plans.value.find((p) => p.id === f.plan).validity}`], ['Phone number', normalisedPhone.value]],
  electricity: [['Provider', f.disco], ['Meter', `${f.meter} (${f.meterType})`], ['Customer', customer.value?.name]],
  tv: [['Provider', provider.value.name], ['Smartcard / IUC', f.smartcard], ['Package', f.plan], ['Customer', customer.value?.name]],
}[props.type]))

// --- Confirm & pay ---
const confirmOpen = ref(false)
const paying = ref(false)
const receipt = ref(null)
const receiptOpen = ref(false)

async function pay() {
  paying.value = true
  error.value = ''
  try {
    const title = {
      airtime: `${networkName.value} Airtime`,
      data: `${networkName.value} ${summary.value[1][1]}`,
      electricity: `${f.disco.split(' (')[0]} · ${f.meterType === 'prepaid' ? 'Prepaid' : 'Postpaid'}`,
      tv: f.plan,
    }[props.type]
    const metaLine = { airtime: normalisedPhone.value, data: normalisedPhone.value, electricity: `Meter ${f.meter}`, tv: `IUC ${f.smartcard}` }[props.type]
    const extra = props.type === 'electricity' && f.meterType === 'prepaid'
      ? { token: Array.from({ length: 5 }, () => String(Math.floor(1000 + Math.random() * 9000))).join('-') }
      : {}
    receipt.value = await wallet.payBill({ type: props.type, title, meta: metaLine, amount: price.value, extra })
    confirmOpen.value = false
    receiptOpen.value = true
    Object.assign(f, { amount: null, plan: null })
  } catch (e) {
    error.value = e.message
    confirmOpen.value = false
  } finally {
    paying.value = false
  }
}

const history = computed(() => wallet.transactions.filter((t) => t.type === props.type).slice(0, 6))
const historyReceipt = (tx) => { receipt.value = tx; receiptOpen.value = true }
</script>

<template>
  <div>
    <DashTitle :title="meta.title" :subtitle="meta.sub" />

    <!-- Bill type switcher -->
    <div class="mb-6 grid grid-cols-4 gap-2 sm:w-fit sm:gap-3">
      <RouterLink v-for="(t, k) in TYPES" :key="k" :to="`/dashboard/bills/${k}`"
        class="flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-semibold transition sm:w-28 sm:flex-row sm:justify-center"
        :class="type === k ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line bg-white text-ink-soft hover:border-brand-300'">
        <component :is="t.icon" class="size-5 sm:size-4" />{{ { airtime: 'Airtime', data: 'Data', electricity: 'Power', tv: 'TV' }[k] }}
      </RouterLink>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <form class="card space-y-5 p-6" @submit.prevent="ready && (confirmOpen = true)">
        <p v-if="error" class="flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700"><AlertCircle class="size-4 shrink-0" />{{ error }}</p>

        <!-- Airtime & data -->
        <template v-if="type === 'airtime' || type === 'data'">
          <div>
            <label class="label" for="bp-phone">Phone number</label>
            <input id="bp-phone" v-model="f.phone" inputmode="tel" class="input text-base tabular" placeholder="0803 000 0000" />
            <p class="mt-1 text-xs text-muted">We’ll detect the network automatically.</p>
          </div>
          <div>
            <span class="label">Network</span>
            <div class="grid grid-cols-4 gap-2">
              <button v-for="n in NETWORKS" :key="n.key" type="button" class="flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-xs font-semibold transition" :class="f.network === n.key ? 'border-brand-500 ring-2 ring-brand-100' : 'border-line'" @click="f.network = n.key">
                <span class="grid size-9 place-items-center rounded-full text-[11px] font-extrabold" :class="n.color">{{ n.name.slice(0, 3).toUpperCase() }}</span>{{ n.name }}
              </button>
            </div>
          </div>
        </template>

        <div v-if="type === 'airtime'">
          <label class="label" for="bp-amt">Amount</label>
          <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft">₦</span><input id="bp-amt" v-model.number="f.amount" type="number" :min="limits[0]" :max="limits[1]" class="input pl-8 text-base font-semibold tabular" placeholder="0" /></div>
          <div class="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            <button v-for="a in [100, 200, 500, 1000, 2000, 5000]" :key="a" type="button" class="rounded-lg border py-2 text-xs font-semibold tabular" :class="f.amount === a ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft'" @click="f.amount = a">{{ naira(a) }}</button>
          </div>
          <p class="mt-1 text-xs text-muted">Between {{ naira(limits[0]) }} and {{ naira(limits[1]) }}.</p>
        </div>

        <div v-if="type === 'data'">
          <span class="label">Choose a plan</span>
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <button v-for="p in plans" :key="p.id" type="button" class="rounded-xl border p-3 text-left transition" :class="f.plan === p.id ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-100' : 'border-line hover:border-brand-300'" @click="f.plan = p.id">
              <span class="block text-lg font-bold">{{ p.label }}</span>
              <span class="block text-xs text-muted">{{ p.validity }}</span>
              <span class="mt-2 block text-sm font-semibold text-brand-700 tabular">{{ naira(p.price) }}</span>
            </button>
          </div>
        </div>

        <!-- Electricity -->
        <template v-if="type === 'electricity'">
          <div>
            <label class="label" for="bp-disco">Electricity company</label>
            <select id="bp-disco" v-model="f.disco" class="input"><option v-for="d in DISCOS" :key="d">{{ d }}</option></select>
          </div>
          <div>
            <span class="label">Meter type</span>
            <div class="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-1">
              <button v-for="m in ['prepaid', 'postpaid']" :key="m" type="button" class="rounded-lg py-2 text-sm font-semibold capitalize" :class="f.meterType === m ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-soft'" @click="f.meterType = m">{{ m }}</button>
            </div>
          </div>
          <div>
            <label class="label" for="bp-meter">Meter number</label>
            <div class="flex gap-2">
              <input id="bp-meter" v-model="f.meter" inputmode="numeric" class="input tabular" placeholder="e.g. 45128890213" />
              <AppButton type="button" variant="secondary" :disabled="verifying" @click="verify"><Loader2 v-if="verifying" class="size-4 animate-spin" />Verify</AppButton>
            </div>
          </div>
        </template>

        <!-- TV -->
        <template v-if="type === 'tv'">
          <div>
            <span class="label">Provider</span>
            <div class="grid grid-cols-3 gap-2">
              <button v-for="p in TV_PROVIDERS" :key="p.key" type="button" class="rounded-xl border py-3 text-sm font-bold" :class="f.provider === p.key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft'" @click="f.provider = p.key">{{ p.name }}</button>
            </div>
          </div>
          <div>
            <label class="label" for="bp-iuc">Smartcard / IUC number</label>
            <div class="flex gap-2">
              <input id="bp-iuc" v-model="f.smartcard" inputmode="numeric" class="input tabular" placeholder="e.g. 7529477124" />
              <AppButton type="button" variant="secondary" :disabled="verifying" @click="verify"><Loader2 v-if="verifying" class="size-4 animate-spin" />Verify</AppButton>
            </div>
          </div>
        </template>

        <!-- Verified customer -->
        <div v-if="customer" class="flex gap-3 rounded-xl border border-mint-500/30 bg-mint-50 p-4">
          <BadgeCheck class="size-5 shrink-0 text-mint-600" />
          <div class="text-sm"><p class="font-semibold">{{ customer.name }}</p><p class="text-ink-soft">{{ customer.address }}</p><p class="text-xs text-muted">{{ customer.extra }}</p></div>
        </div>

        <template v-if="type === 'electricity' && customer">
          <div>
            <label class="label" for="bp-eamt">Amount</label>
            <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-soft">₦</span><input id="bp-eamt" v-model.number="f.amount" type="number" min="1000" class="input pl-8 text-base font-semibold tabular" /></div>
            <div class="mt-3 grid grid-cols-4 gap-2">
              <button v-for="a in [2000, 5000, 10000, 20000]" :key="a" type="button" class="rounded-lg border py-2 text-xs font-semibold tabular" :class="f.amount === a ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft'" @click="f.amount = a">{{ naira(a) }}</button>
            </div>
          </div>
          <div><label class="label" for="bp-ephone">Phone number (for token SMS)</label><input id="bp-ephone" v-model="f.phone" inputmode="tel" class="input tabular" /></div>
        </template>

        <div v-if="type === 'tv' && customer">
          <span class="label">Package</span>
          <div class="grid gap-2 sm:grid-cols-2">
            <button v-for="[name, p] in provider.plans" :key="name" type="button" class="flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition" :class="f.plan === name ? 'border-brand-500 bg-brand-50 font-semibold' : 'border-line hover:border-brand-300'" @click="f.plan = name">
              {{ name }}<span class="font-semibold text-brand-700 tabular">{{ naira(p) }}</span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between border-t border-line pt-5">
          <div>
            <p class="text-xs text-muted">You pay</p>
            <p class="text-2xl font-bold tabular">{{ naira(price) }}</p>
          </div>
          <AppButton type="submit" size="lg" :disabled="!ready">Continue</AppButton>
        </div>
      </form>

      <aside class="space-y-6">
        <div class="card flex items-center gap-4 p-5">
          <span class="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Wallet class="size-5" /></span>
          <div class="flex-1"><p class="text-xs text-muted">Wallet balance</p><p class="text-lg font-bold tabular">{{ naira(wallet.balance) }}</p></div>
          <AppButton to="/dashboard/wallet?fund=1" size="sm" variant="secondary">Top up</AppButton>
        </div>
        <div class="card p-5">
          <h2 class="font-semibold">Recent {{ { airtime: 'airtime', data: 'data', electricity: 'electricity', tv: 'TV' }[type] }} payments</h2>
          <div class="mt-2">
            <TransactionRow v-for="t in history" :key="t.id" :tx="t" class="-mx-2" @open="historyReceipt" />
            <p v-if="!history.length" class="py-8 text-center text-sm text-muted">Nothing yet. Your payments will show here.</p>
          </div>
        </div>
        <div class="flex gap-3 rounded-2xl bg-mint-50 p-4 text-sm text-ink-soft">
          <Gift class="size-5 shrink-0 text-mint-600" />
          <p>Earn <b class="text-mint-600">2% cashback</b> on every bill. Failed transactions are refunded to your wallet automatically.</p>
        </div>
      </aside>
    </div>

    <!-- Confirm -->
    <AppModal v-model="confirmOpen" title="Confirm payment" size="sm">
      <div class="p-5">
        <div class="rounded-2xl bg-canvas p-5 text-center">
          <component :is="meta.icon" class="mx-auto size-7 text-brand-600" />
          <p class="mt-2 text-3xl font-extrabold tabular">{{ naira(price) }}</p>
        </div>
        <dl class="mt-5 space-y-3 text-sm">
          <div v-for="[k, v] in summary" :key="k" class="flex justify-between gap-4"><dt class="text-muted">{{ k }}</dt><dd class="text-right font-medium">{{ v }}</dd></div>
          <div class="flex justify-between"><dt class="text-muted">Pay from</dt><dd class="font-medium">Wallet ({{ naira(wallet.balance) }})</dd></div>
          <div class="flex justify-between"><dt class="text-muted">Cashback</dt><dd class="font-medium text-mint-600">+{{ naira(cashback) }}</dd></div>
        </dl>
        <p v-if="price > wallet.balance" class="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Your balance is too low for this payment. <RouterLink to="/dashboard/wallet?fund=1" class="font-semibold underline">Fund wallet</RouterLink></p>
        <AppButton block size="lg" class="mt-5" :disabled="paying || price > wallet.balance" @click="pay">
          <Loader2 v-if="paying" class="size-4 animate-spin" />{{ paying ? 'Processing…' : `Pay ${naira(price)}` }}
        </AppButton>
        <p class="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck class="size-3.5" /> Protected by AllMyNeeds</p>
      </div>
    </AppModal>

    <ReceiptModal v-model="receiptOpen" :tx="receipt" />
  </div>
</template>
