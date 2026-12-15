<script setup>
import { ref, computed } from 'vue'
import { ArrowLeft, Check, X, Lock, MessageCircle, MapPin, CalendarDays, Clock, RotateCcw, Star, Loader2, Play, CheckCircle2, ImagePlus, Hourglass, Flag } from 'lucide-vue-next'
import { CLIENTS } from '@/data/artisanAccount'
import { useInboxStore } from '@/stores/inbox'
import { naira } from '@/lib/format'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import { useEarningsStore } from '@/stores/earnings'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({ id: String })
const store = useArtisanJobsStore()
const earnings = useEarningsStore()
const job = computed(() => store.byId(props.id))
const client = computed(() => job.value && CLIENTS[job.value.clientId])
const inbox = useInboxStore()
const convo = computed(() => inbox.conversationForBooking(props.id))
const fee = computed(() => Math.round(job.value.amount * earnings.FEE_RATE))
const fmt = (iso) => new Date(iso).toLocaleString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

const ORDER = ['request', 'accepted', 'funded', 'in_progress', 'awaiting_approval', 'completed']
const steps = [
  ['request', 'Request received'], ['accepted', 'You accepted'], ['funded', 'Client paid into escrow'],
  ['in_progress', 'Work started'], ['awaiting_approval', 'Marked complete'], ['completed', 'Approved & paid out'],
]
const reached = (s) => ORDER.indexOf(job.value.status) >= ORDER.indexOf(s)

const busy = ref(false)
const declineOpen = ref(false)
const declineReason = ref('')
const completeOpen = ref(false)
const photos = ref([])
async function act(status, note) {
  busy.value = true
  await store.transition(job.value.id, status, note)
  busy.value = false
  declineOpen.value = false
  completeOpen.value = false
}
function addPhotos(e) {
  for (const f of e.target.files) photos.value.push(URL.createObjectURL(f))
}
// Demo helper: simulate the client side so the full flow can be tried end to end.
async function simulateClient() {
  if (job.value.status === 'accepted') return act('funded', 'Client funded escrow')
  if (job.value.status === 'awaiting_approval') {
    await act('completed', 'Client approved the work')
    earnings.credit(job.value.amount)
  }
}
</script>

<template>
  <div v-if="!job" class="card py-16 text-center"><p class="font-semibold">Booking not found</p><AppButton to="/artisan/bookings" variant="secondary" class="mt-4">Back to bookings</AppButton></div>
  <div v-else>
    <RouterLink to="/artisan/bookings" class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><ArrowLeft class="size-4" /> All bookings</RouterLink>
    <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm text-muted">{{ job.id }}</p>
        <h1 class="text-2xl font-bold tracking-tight">{{ job.service }}</h1>
      </div>
      <StatusBadge :status="job.status" set="job" class="!text-sm" />
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div class="space-y-6">
        <!-- Next-action banner -->
        <div v-if="job.status === 'request'" class="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p class="font-semibold">{{ client.name }} wants to book you</p>
          <p class="mt-1 text-sm text-ink-soft">Respond quickly. Artisans who reply within an hour get 2× more bookings.</p>
          <div class="mt-4 flex flex-wrap gap-2">
            <AppButton variant="success" :disabled="busy" @click="act('accepted', 'You accepted the request')"><Check class="size-4" /> Accept booking</AppButton>
            <AppButton variant="secondary" @click="declineOpen = true"><X class="size-4" /> Decline</AppButton>
            <AppButton variant="ghost" :to="convo ? `/artisan/messages?c=${convo.id}` : '/artisan/messages'"><MessageCircle class="size-4" /> Ask a question</AppButton>
          </div>
        </div>
        <div v-else-if="job.status === 'accepted'" class="flex flex-col gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-5 sm:flex-row sm:items-center">
          <Hourglass class="size-6 shrink-0 text-sky-600" />
          <p class="flex-1 text-sm"><b>Waiting for {{ client.name.split(' ')[0] }} to pay into escrow.</b> Don’t start work until the booking shows as funded.</p>
        </div>
        <div v-else-if="job.status === 'funded'" class="flex flex-col gap-4 rounded-2xl bg-brand-900 p-5 text-white sm:flex-row sm:items-center">
          <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10"><Lock class="size-5" /></span>
          <div class="flex-1"><p class="font-semibold">{{ naira(job.amount) }} is secured in escrow</p><p class="text-sm text-brand-200">You’re guaranteed payment once the client approves the finished work.</p></div>
          <button class="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-brand-900 hover:bg-brand-50" :disabled="busy" @click="act('in_progress', 'You started work')"><Play class="size-4" /> Start job</button>
        </div>
        <div v-else-if="job.status === 'in_progress'" class="flex flex-col gap-4 rounded-2xl bg-brand-900 p-5 text-white sm:flex-row sm:items-center">
          <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10"><Lock class="size-5" /></span>
          <div class="flex-1"><p class="font-semibold">Job in progress · {{ naira(job.amount) }} in escrow</p><p class="text-sm text-brand-200">When you’re done, mark it complete and add photos. The client then approves and you get paid.</p></div>
          <button class="h-11 shrink-0 rounded-xl bg-white px-5 text-sm font-semibold text-brand-900 hover:bg-brand-50" @click="completeOpen = true">Mark as complete</button>
        </div>
        <div v-else-if="job.status === 'awaiting_approval'" class="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <Hourglass class="size-6 shrink-0 text-amber-600" />
          <p class="flex-1 text-sm"><b>Waiting for {{ client.name.split(' ')[0] }} to approve.</b> If they don’t respond within 72 hours, payment is released to you automatically.</p>
        </div>
        <div v-else-if="job.status === 'completed'" class="flex flex-col gap-3 rounded-2xl border border-mint-500/30 bg-mint-50 p-5 sm:flex-row sm:items-center">
          <CheckCircle2 class="size-6 shrink-0 text-mint-600" />
          <p class="flex-1 text-sm"><b>{{ naira(job.amount - fee) }} added to your earnings.</b>
            <template v-if="job.rating"> {{ client.name.split(' ')[0] }} rated you <span class="inline-flex translate-y-0.5"><Star v-for="i in job.rating" :key="i" class="size-3.5 fill-sun-400 text-sun-400" /></span></template>
          </p>
          <AppButton to="/artisan/earnings" size="sm" variant="secondary">Withdraw</AppButton>
        </div>

        <button v-if="['accepted', 'awaiting_approval'].includes(job.status)" class="-mt-3 text-xs font-medium text-muted underline decoration-dotted hover:text-brand-600" @click="simulateClient">
          Demo: simulate client {{ job.status === 'accepted' ? 'paying' : 'approving' }}
        </button>

        <!-- Timeline -->
        <section v-if="job.status !== 'declined'" class="card p-6">
          <h2 class="font-semibold">Progress</h2>
          <ol class="mt-5 grid gap-4 sm:grid-cols-6 sm:gap-2">
            <li v-for="([s, label], i) in steps" :key="s" class="relative flex items-center gap-3 sm:flex-col sm:text-center">
              <span v-if="i" class="absolute top-3.5 right-1/2 hidden h-0.5 w-full sm:block" :class="reached(s) ? 'bg-brand-500' : 'bg-line'" />
              <span class="relative z-10 grid size-7 shrink-0 place-items-center rounded-full" :class="reached(s) ? 'bg-brand-600 text-white' : 'border-2 border-line bg-white'"><Check v-if="reached(s)" class="size-4" /></span>
              <span class="text-xs font-medium" :class="!reached(s) && 'text-muted'">{{ label }}</span>
            </li>
          </ol>
        </section>

        <section class="card p-6">
          <h2 class="font-semibold">Agreement</h2>
          <dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt class="flex items-center gap-1.5 text-muted"><CalendarDays class="size-4" /> Start date</dt><dd class="mt-1 font-medium">{{ fmt(job.scheduled) }}</dd></div>
            <div><dt class="flex items-center gap-1.5 text-muted"><MapPin class="size-4" /> Location</dt><dd class="mt-1 font-medium">{{ job.address }}</dd></div>
            <div><dt class="flex items-center gap-1.5 text-muted"><Clock class="size-4" /> Timeline</dt><dd class="mt-1 font-medium">{{ job.days }} days</dd></div>
            <div><dt class="flex items-center gap-1.5 text-muted"><RotateCcw class="size-4" /> Revisions</dt><dd class="mt-1 font-medium">{{ job.revisions || 'None' }}</dd></div>
          </dl>
          <div v-if="job.notes" class="mt-5"><p class="text-sm font-medium">Client’s notes</p><p class="mt-1 rounded-xl bg-canvas p-4 text-sm text-ink-soft">{{ job.notes }}</p></div>
        </section>
      </div>

      <aside class="space-y-6">
        <div class="card p-5">
          <p class="text-xs font-semibold tracking-wide text-muted uppercase">Client</p>
          <div class="mt-3 flex items-center gap-3">
            <UserAvatar :name="client.name" size="lg" :verified="client.verified" />
            <div><p class="font-semibold">{{ client.name }}</p><p class="text-sm text-ink-soft">{{ client.city }}</p><p class="text-xs text-muted">{{ client.jobs }} {{ client.jobs === 1 ? 'job' : 'jobs' }} · member since {{ client.since }}</p></div>
          </div>
          <AppButton :to="convo ? `/artisan/messages?c=${convo.id}` : '/artisan/messages'" block size="sm" class="mt-5"><MessageCircle class="size-4" /> Message {{ client.name.split(' ')[0] }}</AppButton>
        </div>

        <div class="card p-5">
          <h2 class="font-semibold">Your payout</h2>
          <dl class="mt-4 space-y-2.5 text-sm">
            <div class="flex justify-between"><dt class="text-muted">Job price</dt><dd class="tabular">{{ naira(job.amount) }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">Service fee ({{ earnings.FEE_RATE * 100 }}%)</dt><dd class="tabular">−{{ naira(fee) }}</dd></div>
            <div class="flex justify-between border-t border-line pt-2.5 font-semibold"><dt>You receive</dt><dd class="text-mint-600 tabular">{{ naira(job.amount - fee) }}</dd></div>
          </dl>
        </div>

        <RouterLink v-if="!['request', 'declined', 'completed'].includes(job.status)" to="/contact" class="flex items-center justify-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><Flag class="size-4" /> Report a problem</RouterLink>
      </aside>
    </div>

    <AppModal v-model="declineOpen" title="Decline this request?" size="sm">
      <form class="p-5" @submit.prevent="act('declined', declineReason || 'Declined')">
        <p class="text-sm text-ink-soft">Let {{ client.name.split(' ')[0] }} know why (optional). Declining doesn’t affect your rating.</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button v-for="r in ['Fully booked on that date', 'Outside my service area', 'Not my speciality', 'Budget too low']" :key="r" type="button" class="chip" :class="declineReason === r && 'chip-active'" @click="declineReason = r">{{ r }}</button>
        </div>
        <AppButton type="submit" block class="mt-5" :disabled="busy">Decline request</AppButton>
      </form>
    </AppModal>

    <AppModal v-model="completeOpen" title="Mark job as complete">
      <form class="p-5" @submit.prevent="act('awaiting_approval', 'You marked the job complete')">
        <p class="text-sm text-ink-soft">Add photos of the finished work. Clients approve faster when they can see the result.</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <img v-for="p in photos" :key="p" :src="p" alt="Completed work" class="size-20 rounded-xl object-cover" />
          <label class="grid size-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-muted hover:border-brand-400 hover:text-brand-600">
            <ImagePlus class="size-6" /><input type="file" accept="image/*" multiple class="sr-only" @change="addPhotos" />
          </label>
        </div>
        <AppButton type="submit" block class="mt-5" :disabled="busy"><Loader2 v-if="busy" class="size-4 animate-spin" /> Send for approval</AppButton>
      </form>
    </AppModal>
  </div>
</template>
