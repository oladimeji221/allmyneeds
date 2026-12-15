<script setup>
import { ref, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { User, Shield, Bell, CreditCard, Camera, CheckCircle2, Plus, Trash2, Landmark, Loader2, Smartphone, Briefcase, ImagePlus, X, BadgeCheck } from 'lucide-vue-next'
import { artisanById } from '@/data/catalog'
import { ARTISAN_ID } from '@/data/artisanAccount'
import { useEarningsStore } from '@/stores/earnings'
import { CATEGORIES, STATES } from '@/data/catalog'
import { useAuthStore } from '@/stores/auth'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'

const auth = useAuthStore()
const isArtisan = auth.role === 'artisan'
const isAdmin = auth.role === 'admin'
const tabs = [
  { key: 'profile', label: 'Profile', icon: User },
  ...(isArtisan ? [{ key: 'business', label: 'Business profile', icon: Briefcase }] : []),
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  ...(isAdmin ? [] : [isArtisan ? { key: 'payout', label: 'Payout account', icon: Landmark } : { key: 'payments', label: 'Payment methods', icon: CreditCard }]),
]
const route = useRoute()
const tab = ref(tabs.some((t) => t.key === route.query.tab) ? route.query.tab : 'profile')
const saved = ref('')
const saving = ref(false)

async function save(section, fn) {
  saving.value = true
  await new Promise((r) => setTimeout(r, 600)) // TODO(phase: API)
  fn?.()
  saving.value = false
  saved.value = section
  setTimeout(() => (saved.value = ''), 2500)
}

// ---- Profile ----
const [firstName, ...rest] = (auth.user?.name ?? '').split(' ')
const profile = reactive({
  firstName, lastName: rest.join(' '), email: auth.user?.email ?? '', phone: auth.user?.phone ?? '',
  state: auth.user?.state ?? '', city: auth.user?.city ?? '', categories: [...(auth.user?.preferredCategories ?? [])],
})
const toggleCat = (s) => { const i = profile.categories.indexOf(s); i > -1 ? profile.categories.splice(i, 1) : profile.categories.push(s) }
const saveProfile = () => save('profile', () => auth.update({
  name: `${profile.firstName} ${profile.lastName}`.trim(), email: profile.email, phone: profile.phone,
  state: profile.state, city: profile.city, preferredCategories: profile.categories,
}))

// ---- Business profile (artisan) ----
const me = isArtisan ? artisanById(ARTISAN_ID) : null
const biz = reactive(me ? {
  title: me.title, bio: me.bio, hourly: me.hourly, startingAt: me.startingAt, radius: me.serviceRadiusKm,
  years: me.yearsExp, tools: me.tools, skills: me.skills.join(', '), portfolio: [],
} : {})
const addPortfolio = (e) => { for (const f of e.target.files) biz.portfolio.push(URL.createObjectURL(f)) }
const saveBusiness = () => save('business', () => Object.assign(me, {
  title: biz.title, bio: biz.bio, hourly: Number(biz.hourly), startingAt: Number(biz.startingAt), serviceRadiusKm: Number(biz.radius),
  yearsExp: Number(biz.years), tools: biz.tools, skills: biz.skills.split(',').map((s) => s.trim()).filter(Boolean),
}))

// ---- Payout account (artisan) ----
const earnings = useEarningsStore()
const NG_BANKS = ['Access Bank', 'First Bank', 'GTBank', 'Kuda', 'Moniepoint MFB', 'Opay', 'Palmpay', 'Stanbic IBTC', 'UBA', 'Wema Bank', 'Zenith Bank']
const payout = reactive({ name: earnings.bank.name, number: earnings.bank.number, holder: '' })
const resolving = ref(false)
async function resolveAccount() {
  payout.holder = ''
  if (payout.number.length !== 10) return
  resolving.value = true
  await new Promise((r) => setTimeout(r, 700)) // TODO(phase: API): resolve account name via payment provider
  payout.holder = auth.user.name.toUpperCase()
  resolving.value = false
}
const savePayout = () => save('payout', () => (earnings.bank = { name: payout.name, number: payout.number, holder: payout.holder || earnings.bank.holder }))

// ---- Security ----
const pw = reactive({ current: '', next: '', confirm: '' })
const twoFactor = ref(false)
const sessions = [
  { device: 'Chrome on macOS', where: 'Lagos, NG', when: 'Active now', current: true },
  { device: 'AllMyNeeds app · iPhone', where: 'Lagos, NG', when: '2 days ago' },
]

// ---- Notifications ----
const prefs = reactive(isAdmin ? {
  withdrawals: { email: true, sms: true, push: true },
  disputes: { email: true, sms: false, push: true },
  flags: { email: false, sms: false, push: true },
  verifications: { email: false, sms: false, push: true },
  reports: { email: true, sms: false, push: false },
} : {
  messages: { email: true, sms: false, push: true },
  bookings: { email: true, sms: true, push: true },
  payments: { email: true, sms: true, push: true },
  jobs: { email: true, sms: false, push: true },
  marketing: { email: false, sms: false, push: false },
})
const prefLabels = {
  withdrawals: ['Withdrawals', 'Payouts waiting for approval'],
  disputes: ['Disputes', 'New escrow disputes and replies'],
  flags: ['Moderation', 'Auto-flags and user reports'],
  verifications: ['Verifications', 'Artisans who submitted ID documents'],
  reports: ['Reports', 'Weekly revenue and operations summary'],
  messages: ['Messages', 'New chats from artisans'],
  bookings: ['Bookings', 'Requests, confirmations and reminders'],
  payments: ['Payments', 'Wallet, escrow and bill receipts'],
  jobs: ['Job posts', 'New applicants and quotes'],
  marketing: ['Offers & tips', 'Cashback promos and product news'],
}

// ---- Payment methods ----
const cards = ref([{ id: 1, brand: 'Verve', last4: '4081', exp: '09/27', primary: true }, { id: 2, brand: 'Mastercard', last4: '5521', exp: '02/26' }])
const banks = ref([{ id: 1, bank: 'Access Bank', number: '0123456789', name: auth.user?.name }])
const addCardOpen = ref(false)
const newCard = reactive({ number: '', exp: '', cvv: '' })
function addCard() {
  cards.value.push({ id: Date.now(), brand: newCard.number.startsWith('4') ? 'Visa' : newCard.number.startsWith('5') ? 'Mastercard' : 'Verve', last4: newCard.number.replace(/\D/g, '').slice(-4), exp: newCard.exp })
  Object.assign(newCard, { number: '', exp: '', cvv: '' })
  addCardOpen.value = false
}
const setPrimary = (c) => cards.value.forEach((x) => (x.primary = x === c))
const formatCard = (e) => (newCard.number = e.target.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim())
</script>

<template>
  <div>
    <DashTitle title="Settings" subtitle="Manage your profile, security and payment preferences." />

    <div class="grid gap-6 lg:grid-cols-[220px_1fr]">
      <nav class="flex gap-1 overflow-x-auto lg:flex-col">
        <button v-for="t in tabs" :key="t.key" class="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition" :class="tab === t.key ? 'bg-white text-brand-700 shadow-card' : 'text-ink-soft hover:bg-white/60'" @click="tab = t.key">
          <component :is="t.icon" class="size-4" />{{ t.label }}
        </button>
      </nav>

      <div class="min-w-0">
        <Transition name="fade"><p v-if="saved" class="mb-4 flex items-center gap-2 rounded-xl bg-mint-50 px-4 py-3 text-sm font-medium text-mint-600"><CheckCircle2 class="size-4" /> Changes saved</p></Transition>

        <!-- Profile -->
        <form v-if="tab === 'profile'" class="card divide-y divide-line" @submit.prevent="saveProfile">
          <div class="flex flex-wrap items-center gap-5 p-6">
            <div class="relative"><UserAvatar :name="auth.user.name" size="xl" :verified="auth.user.verified" />
              <label class="absolute right-0 bottom-0 grid size-8 cursor-pointer place-items-center rounded-full bg-brand-600 text-white ring-4 ring-white" aria-label="Change photo"><Camera class="size-4" /><input type="file" accept="image/*" class="sr-only" /></label>
            </div>
            <div>
              <p class="font-semibold">{{ auth.user.name }}</p>
              <p class="text-sm text-muted">Member since {{ new Date(auth.user.joined).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' }) }}</p>
              <p v-if="auth.user.verified" class="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-mint-600"><CheckCircle2 class="size-3.5" /> Verified account</p>
            </div>
          </div>
          <div class="grid gap-4 p-6 sm:grid-cols-2">
            <div><label class="label" for="s-fn">First name</label><input id="s-fn" v-model="profile.firstName" class="input" /></div>
            <div><label class="label" for="s-ln">Last name</label><input id="s-ln" v-model="profile.lastName" class="input" /></div>
            <div><label class="label" for="s-em">Email</label><input id="s-em" v-model="profile.email" type="email" class="input" /></div>
            <div><label class="label" for="s-ph">Phone</label><input id="s-ph" v-model="profile.phone" type="tel" class="input" /></div>
            <div><label class="label" for="s-st">State</label><select id="s-st" v-model="profile.state" class="input"><option value="">Select…</option><option v-for="s in STATES" :key="s">{{ s }}</option></select></div>
            <div><label class="label" for="s-ct">City / area</label><input id="s-ct" v-model="profile.city" class="input" /></div>
          </div>
          <div v-if="!isArtisan && !isAdmin" class="p-6">
            <p class="label">Services you hire most</p>
            <p class="-mt-1 mb-3 text-xs text-muted">We’ll recommend artisans in these categories.</p>
            <div class="flex flex-wrap gap-2">
              <button v-for="c in CATEGORIES" :key="c.slug" type="button" class="chip" :class="profile.categories.includes(c.slug) && 'chip-active'" @click="toggleCat(c.slug)">{{ c.name }}</button>
            </div>
          </div>
          <div class="flex justify-end gap-2 p-4"><AppButton type="submit" :disabled="saving"><Loader2 v-if="saving" class="size-4 animate-spin" /> Save changes</AppButton></div>
        </form>

        <!-- Business profile (artisan) -->
        <form v-else-if="tab === 'business'" class="card divide-y divide-line" @submit.prevent="saveBusiness">
          <div class="grid gap-4 p-6 sm:grid-cols-2">
            <div class="sm:col-span-2"><label class="label" for="b-title">Professional title</label><input id="b-title" v-model="biz.title" class="input" placeholder="e.g. Master Carpenter" /></div>
            <div class="sm:col-span-2">
              <label class="label" for="b-bio">About you</label>
              <textarea id="b-bio" v-model="biz.bio" rows="4" maxlength="600" class="input" />
              <p class="mt-1 text-right text-xs text-muted tabular">{{ biz.bio.length }}/600</p>
            </div>
            <div><label class="label" for="b-skills">Skills <span class="font-normal text-muted">(comma separated)</span></label><input id="b-skills" v-model="biz.skills" class="input" /></div>
            <div><label class="label" for="b-tools">Tools &amp; equipment</label><input id="b-tools" v-model="biz.tools" class="input" /></div>
          </div>
          <div class="grid gap-4 p-6 sm:grid-cols-4">
            <div><label class="label" for="b-hr">Hourly rate</label><div class="relative"><span class="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted">₦</span><input id="b-hr" v-model.number="biz.hourly" type="number" class="input pl-7 tabular" /></div></div>
            <div><label class="label" for="b-from">Jobs start at</label><div class="relative"><span class="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted">₦</span><input id="b-from" v-model.number="biz.startingAt" type="number" class="input pl-7 tabular" /></div></div>
            <div><label class="label" for="b-rad">Service radius</label><div class="relative"><input id="b-rad" v-model.number="biz.radius" type="number" class="input pr-10 tabular" /><span class="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted">km</span></div></div>
            <div><label class="label" for="b-yrs">Years of experience</label><input id="b-yrs" v-model.number="biz.years" type="number" class="input tabular" /></div>
          </div>
          <div class="p-6">
            <p class="label">Portfolio</p>
            <p class="-mt-1 mb-3 text-xs text-muted">Photos of finished work appear on your public profile. Add at least 5.</p>
            <div class="flex flex-wrap gap-2">
              <div v-for="(img, i) in biz.portfolio" :key="img" class="relative size-24 overflow-hidden rounded-xl">
                <img :src="img" alt="" class="size-full object-cover" />
                <button type="button" class="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-ink/70 text-white" aria-label="Remove" @click="biz.portfolio.splice(i, 1)"><X class="size-3.5" /></button>
              </div>
              <label class="grid size-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-muted hover:border-brand-400 hover:text-brand-600"><ImagePlus class="size-6" /><input type="file" accept="image/*" multiple class="sr-only" @change="addPortfolio" /></label>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 p-4">
            <RouterLink :to="`/artisans/${me.id}`" class="text-sm font-semibold text-brand-600 hover:underline">View public profile</RouterLink>
            <AppButton type="submit" :disabled="saving"><Loader2 v-if="saving" class="size-4 animate-spin" /> Save business profile</AppButton>
          </div>
        </form>

        <!-- Security -->
        <div v-else-if="tab === 'security'" class="space-y-6">
          <form class="card p-6" @submit.prevent="save('security', () => Object.assign(pw, { current: '', next: '', confirm: '' }))">
            <h2 class="font-semibold">Change password</h2>
            <div class="mt-4 grid max-w-md gap-4">
              <div><label class="label" for="pw-c">Current password</label><PasswordInput id="pw-c" v-model="pw.current" /></div>
              <div><label class="label" for="pw-n">New password</label><PasswordInput id="pw-n" v-model="pw.next" meter autocomplete="new-password" /></div>
              <div><label class="label" for="pw-r">Confirm new password</label><PasswordInput id="pw-r" v-model="pw.confirm" autocomplete="new-password" :invalid="!!pw.confirm && pw.confirm !== pw.next" /></div>
            </div>
            <AppButton type="submit" class="mt-5" :disabled="!pw.current || pw.next.length < 8 || pw.next !== pw.confirm || saving">Update password</AppButton>
          </form>
          <div class="card p-6">
            <div class="flex items-start justify-between gap-4">
              <div><h2 class="font-semibold">Two-step verification</h2><p class="mt-1 text-sm text-ink-soft">Require a code sent to your phone when signing in on a new device.</p></div>
              <ToggleSwitch v-model="twoFactor" />
            </div>
          </div>
          <div class="card p-6">
            <h2 class="font-semibold">Active sessions</h2>
            <ul class="mt-4 divide-y divide-line">
              <li v-for="s in sessions" :key="s.device" class="flex items-center gap-3 py-3">
                <span class="grid size-10 place-items-center rounded-xl bg-canvas text-ink-soft"><Smartphone class="size-5" /></span>
                <div class="flex-1"><p class="text-sm font-medium">{{ s.device }}</p><p class="text-xs text-muted">{{ s.where }} · {{ s.when }}</p></div>
                <span v-if="s.current" class="text-xs font-semibold text-mint-600">This device</span>
                <button v-else class="text-xs font-semibold text-rose-600 hover:underline">Sign out</button>
              </li>
            </ul>
          </div>
          <div class="card border-rose-200 p-6">
            <h2 class="font-semibold text-rose-600">Deactivate account</h2>
            <p class="mt-1 text-sm text-ink-soft">Your profile will be hidden and you won’t be able to book or pay. Withdraw your wallet balance first.</p>
            <AppButton variant="secondary" size="sm" class="mt-4 !text-rose-600">Deactivate account</AppButton>
          </div>
        </div>

        <!-- Notifications -->
        <form v-else-if="tab === 'notifications'" class="card" @submit.prevent="save('notifications')">
          <div class="grid grid-cols-[1fr_repeat(3,56px)] items-center gap-y-1 border-b border-line px-6 py-3 text-xs font-semibold text-muted">
            <span>Notify me about</span><span class="text-center">Email</span><span class="text-center">SMS</span><span class="text-center">Push</span>
          </div>
          <div v-for="(channels, key) in prefs" :key="key" class="grid grid-cols-[1fr_repeat(3,56px)] items-center border-b border-line px-6 py-4 last:border-0">
            <div><p class="text-sm font-medium">{{ prefLabels[key][0] }}</p><p class="text-xs text-muted">{{ prefLabels[key][1] }}</p></div>
            <label v-for="c in ['email', 'sms', 'push']" :key="c" class="flex justify-center"><input v-model="channels[c]" type="checkbox" class="size-4 rounded accent-brand-600" :aria-label="`${prefLabels[key][0]} by ${c}`" /></label>
          </div>
          <div class="flex justify-end border-t border-line p-4"><AppButton type="submit" :disabled="saving">Save preferences</AppButton></div>
        </form>

        <!-- Payout account (artisan) -->
        <form v-else-if="tab === 'payout'" class="card max-w-xl p-6" @submit.prevent="savePayout">
          <h2 class="font-semibold">Where should we send your money?</h2>
          <p class="mt-1 text-sm text-ink-soft">Withdrawals go to this account. It must be in your name.</p>
          <div class="mt-5 space-y-4">
            <div><label class="label" for="pb">Bank</label><select id="pb" v-model="payout.name" class="input" @change="resolveAccount"><option v-for="b in NG_BANKS" :key="b">{{ b }}</option></select></div>
            <div>
              <label class="label" for="pn">Account number</label>
              <input id="pn" v-model="payout.number" inputmode="numeric" maxlength="10" class="input tabular tracking-wider" @input="resolveAccount" />
              <p v-if="resolving" class="mt-1.5 flex items-center gap-1.5 text-xs text-muted"><Loader2 class="size-3.5 animate-spin" /> Checking account…</p>
              <p v-else-if="payout.holder" class="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-mint-600"><BadgeCheck class="size-4" /> {{ payout.holder }}</p>
            </div>
          </div>
          <AppButton type="submit" class="mt-6" :disabled="saving || payout.number.length !== 10">Save payout account</AppButton>
        </form>

        <!-- Payment methods -->
        <div v-else class="space-y-6">
          <div class="card p-6">
            <div class="flex items-center justify-between"><h2 class="font-semibold">Cards</h2><AppButton size="sm" variant="secondary" @click="addCardOpen = true"><Plus class="size-4" /> Add card</AppButton></div>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <div v-for="c in cards" :key="c.id" class="relative overflow-hidden rounded-2xl p-5 text-white" :class="c.primary ? 'bg-gradient-to-br from-brand-700 to-brand-900' : 'bg-gradient-to-br from-slate-600 to-slate-800'">
                <div class="flex items-center justify-between text-sm font-semibold"><span>{{ c.brand }}</span><span v-if="c.primary" class="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">Primary</span></div>
                <p class="mt-8 font-mono text-lg tracking-widest">•••• •••• •••• {{ c.last4 }}</p>
                <div class="mt-3 flex items-center justify-between text-xs text-white/70">
                  <span>Expires {{ c.exp }}</span>
                  <span class="flex gap-3">
                    <button v-if="!c.primary" class="font-semibold text-white hover:underline" @click="setPrimary(c)">Make primary</button>
                    <button class="text-white/80 hover:text-white" aria-label="Remove card" @click="cards = cards.filter((x) => x !== c)"><Trash2 class="size-4" /></button>
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div class="card p-6">
            <h2 class="font-semibold">Bank accounts for refunds</h2>
            <div v-for="b in banks" :key="b.id" class="mt-4 flex items-center gap-3 rounded-xl border border-line p-4">
              <span class="grid size-10 place-items-center rounded-xl bg-canvas text-ink-soft"><Landmark class="size-5" /></span>
              <div class="flex-1"><p class="text-sm font-semibold">{{ b.bank }} · {{ b.number }}</p><p class="text-xs text-muted">{{ b.name }}</p></div>
              <CheckCircle2 class="size-5 text-mint-500" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppModal v-model="addCardOpen" title="Add a debit card" size="sm">
      <form class="space-y-4 p-5" @submit.prevent="addCard">
        <div><label class="label" for="cn">Card number</label><input id="cn" :value="newCard.number" inputmode="numeric" autocomplete="cc-number" class="input font-mono tracking-wider" placeholder="0000 0000 0000 0000" @input="formatCard" /></div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="label" for="ce">Expiry</label><input id="ce" v-model="newCard.exp" autocomplete="cc-exp" maxlength="5" placeholder="MM/YY" class="input tabular" /></div>
          <div><label class="label" for="cc">CVV</label><input id="cc" v-model="newCard.cvv" autocomplete="cc-csc" inputmode="numeric" maxlength="4" type="password" class="input" /></div>
        </div>
        <p class="text-xs text-muted">We’ll charge ₦50 to verify the card and refund it immediately.</p>
        <AppButton type="submit" block :disabled="newCard.number.replace(/\s/g, '').length < 16 || newCard.exp.length < 5 || newCard.cvv.length < 3">Add card</AppButton>
      </form>
    </AppModal>
  </div>
</template>
