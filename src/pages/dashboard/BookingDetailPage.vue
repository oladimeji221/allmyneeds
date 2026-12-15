<script setup>
import { ref, computed } from 'vue'
import { ArrowLeft, Check, Lock, MessageCircle, Phone, MapPin, CalendarDays, Star, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-vue-next'
import { BOOKINGS } from '@/data/account'
import { useInboxStore } from '@/stores/inbox'
import { artisanById } from '@/data/catalog'
import { naira } from '@/lib/format'
import { useWalletStore } from '@/stores/wallet'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import StarRating from '@/components/ui/StarRating.vue'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({ id: String })
const wallet = useWalletStore()
const booking = ref(BOOKINGS.find((b) => b.id === props.id))
const artisan = computed(() => booking.value && artisanById(booking.value.artisanId))
const inbox = useInboxStore()
const convo = computed(() => inbox.conversationForBooking(props.id))
const fmt = (iso) => iso && new Date(iso).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

// ---- Actions (local only until the bookings API exists) ----
const approveOpen = ref(false)
const cancelOpen = ref(false)
const reviewOpen = ref(false)
const busy = ref(false)
const rating = ref(0)
const reviewText = ref('')

async function approve() {
  busy.value = true
  await new Promise((r) => setTimeout(r, 900))
  booking.value.status = 'completed'
  booking.value.milestones.forEach((m) => (m.done = true))
  booking.value.milestones.at(-1).at = new Date().toISOString()
  wallet.escrow = Math.max(0, wallet.escrow - booking.value.amount)
  busy.value = false
  approveOpen.value = false
  reviewOpen.value = true
}
async function cancel() {
  busy.value = true
  await new Promise((r) => setTimeout(r, 700))
  booking.value.status = 'cancelled'
  booking.value.milestones = [...booking.value.milestones.filter((m) => m.done), { label: 'Cancelled by client', at: new Date().toISOString(), done: true }]
  busy.value = false
  cancelOpen.value = false
}
function submitReview() {
  booking.value.reviewed = true
  reviewOpen.value = false
}
</script>

<template>
  <div v-if="!booking" class="card py-16 text-center">
    <p class="font-semibold">Booking not found</p>
    <AppButton to="/dashboard/bookings" variant="secondary" class="mt-4">Back to bookings</AppButton>
  </div>
  <div v-else>
    <RouterLink to="/dashboard/bookings" class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><ArrowLeft class="size-4" /> All bookings</RouterLink>
    <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm text-muted">{{ booking.id }}</p>
        <h1 class="text-2xl font-bold tracking-tight">{{ booking.service }}</h1>
      </div>
      <StatusBadge :status="booking.status" class="!text-sm" />
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div class="space-y-6">
        <!-- Escrow banner -->
        <div v-if="booking.status === 'in_progress'" class="flex flex-col gap-4 rounded-2xl bg-brand-900 p-5 text-white sm:flex-row sm:items-center">
          <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10"><Lock class="size-5" /></span>
          <div class="flex-1">
            <p class="font-semibold">{{ naira(booking.amount) }} is safely held in escrow</p>
            <p class="text-sm text-brand-200">Only approve once you’re satisfied with the work. The money is then released to {{ artisan.name.split(' ')[0] }}.</p>
          </div>
          <button class="h-11 shrink-0 rounded-xl bg-white px-5 text-sm font-semibold text-brand-900 hover:bg-brand-50" @click="approveOpen = true">Approve &amp; release</button>
        </div>
        <div v-else-if="booking.status === 'completed' && !booking.reviewed" class="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <Star class="size-6 shrink-0 fill-sun-400 text-sun-400" />
          <p class="flex-1 text-sm">How did {{ artisan.name.split(' ')[0] }} do? Your review helps other clients choose well.</p>
          <AppButton size="sm" @click="reviewOpen = true">Leave a review</AppButton>
        </div>

        <!-- Timeline -->
        <section class="card p-6">
          <h2 class="font-semibold">Progress</h2>
          <ol class="mt-5">
            <li v-for="(m, i) in booking.milestones" :key="m.label" class="relative flex gap-4 pb-6 last:pb-0">
              <span v-if="i < booking.milestones.length - 1" class="absolute top-7 left-[13px] h-[calc(100%-1.5rem)] w-0.5" :class="m.done && booking.milestones[i + 1].done ? 'bg-brand-500' : 'bg-line'" />
              <span class="relative z-10 grid size-7 shrink-0 place-items-center rounded-full" :class="m.done ? 'bg-brand-600 text-white' : 'border-2 border-line bg-white'">
                <Check v-if="m.done" class="size-4" />
              </span>
              <div class="pt-0.5">
                <p class="text-sm font-semibold" :class="!m.done && 'text-muted'">{{ m.label }}</p>
                <p v-if="m.at" class="text-xs text-muted">{{ fmt(m.at) }}</p>
              </div>
            </li>
          </ol>
        </section>

        <section class="card p-6">
          <h2 class="font-semibold">Job details</h2>
          <dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt class="flex items-center gap-1.5 text-muted"><CalendarDays class="size-4" /> Scheduled for</dt><dd class="mt-1 font-medium">{{ fmt(booking.scheduled) }}</dd></div>
            <div><dt class="flex items-center gap-1.5 text-muted"><MapPin class="size-4" /> Address</dt><dd class="mt-1 font-medium">{{ booking.address }}</dd></div>
          </dl>
          <p v-if="booking.notes" class="mt-4 rounded-xl bg-canvas p-4 text-sm text-ink-soft">{{ booking.notes }}</p>
        </section>
      </div>

      <aside class="space-y-6">
        <div class="card p-5">
          <div class="flex items-center gap-3">
            <UserAvatar :name="artisan.name" size="lg" :verified="artisan.verified" />
            <div>
              <RouterLink :to="`/artisans/${artisan.id}`" class="font-semibold hover:text-brand-700">{{ artisan.name }}</RouterLink>
              <p class="text-sm text-ink-soft">{{ artisan.title }}</p>
              <StarRating :rating="artisan.rating" :reviews="artisan.reviews" />
            </div>
          </div>
          <div class="mt-5 grid grid-cols-2 gap-2">
            <AppButton :to="convo ? `/dashboard/messages?c=${convo.id}` : '/dashboard/messages'" size="sm"><MessageCircle class="size-4" /> Message</AppButton>
            <AppButton href="tel:+2348000000000" variant="secondary" size="sm"><Phone class="size-4" /> Call</AppButton>
          </div>
        </div>

        <div class="card p-5">
          <h2 class="font-semibold">Payment</h2>
          <dl class="mt-4 space-y-2.5 text-sm">
            <div class="flex justify-between"><dt class="text-muted">Service</dt><dd class="tabular">{{ naira(booking.amount) }}</dd></div>
            <div class="flex justify-between"><dt class="text-muted">Service fee</dt><dd class="tabular">{{ naira(0) }}</dd></div>
            <div class="flex justify-between border-t border-line pt-2.5 font-semibold"><dt>Total</dt><dd class="tabular">{{ naira(booking.amount) }}</dd></div>
          </dl>
          <AppButton v-if="booking.status === 'confirmed'" block class="mt-5" to="/dashboard/wallet">Pay into escrow</AppButton>
        </div>

        <button v-if="['pending', 'confirmed'].includes(booking.status)" class="w-full text-center text-sm font-medium text-rose-600 hover:underline" @click="cancelOpen = true">Cancel booking</button>
        <RouterLink v-if="booking.status === 'in_progress'" to="/contact" class="flex items-center justify-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><AlertTriangle class="size-4" /> Raise a dispute</RouterLink>
      </aside>
    </div>

    <AppModal v-model="approveOpen" title="Approve and release payment?" size="sm">
      <div class="p-5">
        <p class="text-sm text-ink-soft">This releases <b class="text-ink tabular">{{ naira(booking.amount) }}</b> to {{ artisan.name }}. This can’t be undone.</p>
        <div class="mt-5 grid grid-cols-2 gap-2">
          <AppButton variant="secondary" @click="approveOpen = false">Not yet</AppButton>
          <AppButton variant="success" :disabled="busy" @click="approve"><Loader2 v-if="busy" class="size-4 animate-spin" /> Release</AppButton>
        </div>
      </div>
    </AppModal>

    <AppModal v-model="cancelOpen" title="Cancel this booking?" size="sm">
      <div class="p-5">
        <p class="text-sm text-ink-soft">{{ artisan.name.split(' ')[0] }} will be notified. Any amount you paid is refunded to your wallet.</p>
        <div class="mt-5 grid grid-cols-2 gap-2">
          <AppButton variant="secondary" @click="cancelOpen = false">Keep booking</AppButton>
          <AppButton class="!bg-rose-600 hover:!bg-rose-700" :disabled="busy" @click="cancel"><Loader2 v-if="busy" class="size-4 animate-spin" /> Cancel it</AppButton>
        </div>
      </div>
    </AppModal>

    <AppModal v-model="reviewOpen" title="Rate your experience">
      <form class="p-5" @submit.prevent="submitReview">
        <div class="text-center">
          <CheckCircle2 class="mx-auto size-10 text-mint-500" />
          <p class="mt-2 font-semibold">How was {{ artisan.name.split(' ')[0] }}’s work?</p>
          <div class="mt-3 flex justify-center gap-1">
            <button v-for="i in 5" :key="i" type="button" :aria-label="`${i} stars`" @click="rating = i"><Star class="size-8 transition" :class="i <= rating ? 'fill-sun-400 text-sun-400' : 'text-line hover:text-sun-400'" /></button>
          </div>
        </div>
        <textarea v-model="reviewText" rows="4" class="input mt-5" placeholder="Quality, timeliness, communication…" />
        <AppButton type="submit" block class="mt-4" :disabled="!rating">Submit review</AppButton>
      </form>
    </AppModal>
  </div>
</template>
