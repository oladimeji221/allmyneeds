<script setup>
import { ref, computed } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { Percent, Banknote, Power, Megaphone, CheckCircle2, Info, TriangleAlert } from 'lucide-vue-next'
import { useAdminStore, clone } from '@/stores/admin'
import { naira } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'

const admin = useAdminStore()
const draft = ref(clone(admin.settings))
const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(admin.settings))
const saving = ref(false)
const savedCount = ref(null)

const RATE_LIMITS = { serviceFee: [0, 20], commission: [0, 10] }
const errors = computed(() => {
  const e = {}
  const d = draft.value
  if (!(d.serviceFee >= RATE_LIMITS.serviceFee[0] && d.serviceFee <= RATE_LIMITS.serviceFee[1])) e.serviceFee = 'Between 0% and 20%.'
  for (const k of Object.keys(d.commissions)) if (!(d.commissions[k] >= 0 && d.commissions[k] <= 10)) e[k] = 'Between 0% and 10%.'
  if (!(d.minWithdrawal >= 100)) e.minWithdrawal = 'At least ₦100.'
  if (!(d.autoApproveUnder >= 0)) e.autoApproveUnder = 'Enter an amount.'
  if (!(d.escrowAutoReleaseHours >= 24 && d.escrowAutoReleaseHours <= 336)) e.escrowAutoReleaseHours = 'Between 24 hours and 14 days.'
  if (d.maintenance.on && d.maintenance.message.trim().length < 10) e.message = 'Write the message users will see.'
  return e
})
const valid = computed(() => !Object.keys(errors.value).length)

async function save() {
  if (!valid.value) return
  saving.value = true
  savedCount.value = await admin.saveSettings(draft.value)
  saving.value = false
  setTimeout(() => (savedCount.value = null), 3000)
}
const discard = () => (draft.value = clone(admin.settings))
onBeforeRouteLeave(() => !dirty.value || window.confirm('You have unsaved changes to platform settings. Leave without saving?'))

const SERVICES = [['bookings', 'Artisan bookings', 'Clients can book and pay artisans through escrow.'], ['airtime', 'Airtime', 'All four networks.'], ['data', 'Data bundles', 'All four networks.'], ['electricity', 'Electricity', 'Prepaid and postpaid tokens.'], ['tv', 'TV subscriptions', 'DStv, GOtv and Startimes.'], ['marketplace', 'Marketplace', 'Posting new marketplace listings.']]
const BILLS = [['airtime', 'Airtime'], ['data', 'Data'], ['electricity', 'Electricity'], ['tv', 'TV']]
// What a typical ₦100,000 booking looks like at the draft rate.
const example = computed(() => { const fee = Math.round(100000 * draft.value.serviceFee / 100); return { fee, artisan: 100000 - fee } })
const servicesOff = computed(() => SERVICES.filter(([k]) => !draft.value.services[k]).map(([, l]) => l))
</script>

<template>
  <div class="pb-24">
    <DashTitle title="Platform settings" subtitle="Fees, limits and switches that apply to everyone on AllMyNeeds. Changes are logged." />

    <div class="grid gap-6 xl:grid-cols-2">
      <section class="card p-5">
        <h2 class="flex items-center gap-2 font-semibold"><Percent class="size-4 text-muted" /> Fees & commissions</h2>
        <div class="mt-4">
          <label class="label" for="fee">Escrow service fee (charged to the artisan)</label>
          <div class="relative w-40"><input id="fee" v-model.number="draft.serviceFee" type="number" step="0.5" min="0" max="20" class="input pr-8" /><span class="absolute top-1/2 right-3 -translate-y-1/2 text-muted">%</span></div>
          <p v-if="errors.serviceFee" class="mt-1 text-xs text-rose-600">{{ errors.serviceFee }}</p>
          <p v-else class="mt-1.5 text-xs text-muted">On a ₦100,000 job: artisan receives {{ naira(example.artisan) }}, AllMyNeeds keeps {{ naira(example.fee) }}.</p>
        </div>
        <p class="label mt-5">Bill payment commission (paid to us by the provider)</p>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div v-for="[k, l] in BILLS" :key="k">
            <label class="text-xs text-muted" :for="`c-${k}`">{{ l }}</label>
            <div class="relative mt-1"><input :id="`c-${k}`" v-model.number="draft.commissions[k]" type="number" step="0.1" min="0" max="10" class="input pr-7" /><span class="absolute top-1/2 right-2.5 -translate-y-1/2 text-sm text-muted">%</span></div>
            <p v-if="errors[k]" class="mt-1 text-xs text-rose-600">{{ errors[k] }}</p>
          </div>
        </div>
        <p class="mt-3 flex items-start gap-1.5 text-xs text-muted"><Info class="mt-px size-3.5 shrink-0" /> Must match the rates in your VTU provider agreement. Customers always pay face value.</p>
      </section>

      <section class="card p-5">
        <h2 class="flex items-center gap-2 font-semibold"><Banknote class="size-4 text-muted" /> Withdrawals & escrow</h2>
        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label class="label" for="minw">Minimum withdrawal</label>
            <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">₦</span><input id="minw" v-model.number="draft.minWithdrawal" type="number" min="100" class="input pl-8" /></div>
            <p v-if="errors.minWithdrawal" class="mt-1 text-xs text-rose-600">{{ errors.minWithdrawal }}</p>
          </div>
          <div>
            <label class="label" for="auto">Auto-approve below</label>
            <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">₦</span><input id="auto" v-model.number="draft.autoApproveUnder" type="number" min="0" class="input pl-8" /></div>
            <p v-if="errors.autoApproveUnder" class="mt-1 text-xs text-rose-600">{{ errors.autoApproveUnder }}</p>
            <p v-else class="mt-1 text-xs text-muted">Larger amounts wait for Finance.</p>
          </div>
          <div class="sm:col-span-2">
            <label class="label" for="rel">Release escrow automatically after</label>
            <div class="flex items-center gap-2"><input id="rel" v-model.number="draft.escrowAutoReleaseHours" type="number" min="24" max="336" class="input w-28" /><span class="text-sm text-ink-soft">hours, if the client doesn’t approve or dispute</span></div>
            <p v-if="errors.escrowAutoReleaseHours" class="mt-1 text-xs text-rose-600">{{ errors.escrowAutoReleaseHours }}</p>
          </div>
        </div>
      </section>

      <section class="card p-5">
        <h2 class="flex items-center gap-2 font-semibold"><Power class="size-4 text-muted" /> Services</h2>
        <p class="mt-1 text-xs text-muted">Switch a service off during a provider outage. Users see it as “temporarily unavailable”.</p>
        <ul class="mt-3 divide-y divide-line">
          <li v-for="[k, l, d] in SERVICES" :key="k" class="flex items-center justify-between gap-4 py-3">
            <div><p class="text-sm font-medium">{{ l }}</p><p class="text-xs text-muted">{{ d }}</p></div>
            <ToggleSwitch v-model="draft.services[k]" :aria-label="l" />
          </li>
        </ul>
        <p class="mt-2 text-sm font-medium">Sign-ups</p>
        <div class="mt-2 space-y-2">
          <ToggleSwitch v-model="draft.registrations.clients" label="New clients can register" />
          <ToggleSwitch v-model="draft.registrations.artisans" label="New artisans can register" />
        </div>
      </section>

      <section class="card p-5">
        <h2 class="flex items-center gap-2 font-semibold"><Megaphone class="size-4 text-muted" /> Maintenance banner</h2>
        <div class="mt-3"><ToggleSwitch v-model="draft.maintenance.on" label="Show a banner to every signed-in user" /></div>
        <label class="label mt-4" for="msg">Message</label>
        <textarea id="msg" v-model="draft.maintenance.message" rows="3" maxlength="160" class="input resize-none" />
        <p class="mt-1 flex justify-between text-xs"><span class="text-rose-600">{{ errors.message }}</span><span class="text-muted">{{ draft.maintenance.message.length }}/160</span></p>
        <p class="label mt-3">Preview</p>
        <div class="flex items-start gap-2 rounded-xl px-4 py-3 text-sm" :class="draft.maintenance.on ? 'bg-amber-50 text-amber-800' : 'bg-canvas text-muted'">
          <TriangleAlert class="mt-0.5 size-4 shrink-0" /> {{ draft.maintenance.message || 'Your message here' }}
        </div>
      </section>
    </div>

    <!-- Sticky save bar -->
    <Transition enter-from-class="translate-y-full opacity-0" leave-to-class="translate-y-full opacity-0" enter-active-class="transition duration-200" leave-active-class="transition duration-150">
      <div v-if="dirty || savedCount !== null" class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white lg:left-[260px]">
        <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <p v-if="savedCount !== null && !dirty" class="flex items-center gap-2 text-sm font-medium text-mint-600"><CheckCircle2 class="size-4" /> {{ savedCount ? `${savedCount} change${savedCount > 1 ? 's' : ''} saved and logged` : 'Nothing changed' }}</p>
          <p v-else class="text-sm"><b>Unsaved changes.</b> <span v-if="servicesOff.length" class="text-amber-700">{{ servicesOff.join(', ') }} will be switched off.</span></p>
          <div v-if="dirty" class="flex gap-2">
            <AppButton variant="ghost" size="sm" @click="discard">Discard</AppButton>
            <AppButton size="sm" :disabled="saving || !valid" @click="save">{{ saving ? 'Saving…' : 'Save changes' }}</AppButton>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
