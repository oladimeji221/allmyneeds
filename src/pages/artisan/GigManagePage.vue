<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Pencil, Pause, Play, Trash2, Eye, MessageCircle, ShoppingBag, Percent, Clock, RotateCcw, MapPin, ExternalLink } from 'lucide-vue-next'
import { CLIENTS } from '@/data/artisanAccount'
import { categoryBySlug } from '@/data/catalog'
import { naira, compact } from '@/lib/format'
import { useGigsStore } from '@/stores/gigs'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({ id: String })
const router = useRouter()
const store = useGigsStore()
const jobs = useArtisanJobsStore()
const gig = computed(() => store.byId(props.id))
const orders = computed(() => jobs.jobs.filter((j) => j.gigId === props.id && j.status !== 'declined'))
const deleteOpen = ref(false)
function remove() {
  store.remove(props.id)
  router.push('/artisan/gigs')
}
</script>

<template>
  <div v-if="!gig" class="card py-16 text-center"><p class="font-semibold">Gig not found</p><AppButton to="/artisan/gigs" variant="secondary" class="mt-4">Back to gigs</AppButton></div>
  <div v-else>
    <RouterLink to="/artisan/gigs" class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><ArrowLeft class="size-4" /> My gigs</RouterLink>
    <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div class="flex flex-wrap items-center gap-2"><h1 class="text-2xl font-bold tracking-tight">{{ gig.title }}</h1><StatusBadge :status="gig.status" /></div>
        <p class="mt-1 text-sm text-muted">{{ categoryBySlug(gig.category).name }} · {{ gig.pricing === 'hourly' ? `${naira(gig.price)}/hr` : `From ${naira(gig.price)}` }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <AppButton v-if="gig.id === 'custom-furniture-design'" :to="`/gigs/${gig.id}`" variant="ghost" size="sm"><ExternalLink class="size-4" /> View live</AppButton>
        <AppButton :to="`/artisan/gigs/${gig.id}/edit`" variant="secondary" size="sm"><Pencil class="size-4" /> Edit</AppButton>
        <AppButton variant="secondary" size="sm" @click="store.toggle(gig.id)"><component :is="gig.status === 'active' ? Pause : Play" class="size-4" />{{ gig.status === 'active' ? 'Pause' : 'Resume' }}</AppButton>
        <AppButton variant="ghost" size="sm" class="!text-rose-600" aria-label="Delete gig" @click="deleteOpen = true"><Trash2 class="size-4" /></AppButton>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div v-for="s in [
        { l: 'Views', v: compact(gig.stats.views), i: Eye }, { l: 'Enquiries', v: gig.stats.inquiries, i: MessageCircle },
        { l: 'Orders', v: gig.stats.orders, i: ShoppingBag }, { l: 'Conversion', v: (gig.stats.views ? ((gig.stats.orders / gig.stats.views) * 100).toFixed(1) : '0.0') + '%', i: Percent },
      ]" :key="s.l" class="card p-4">
        <p class="flex items-center gap-1.5 text-xs text-muted"><component :is="s.i" class="size-3.5" />{{ s.l }}</p>
        <p class="mt-1 text-2xl font-bold tabular">{{ s.v }}</p>
      </div>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section class="card p-6">
        <h2 class="font-semibold">Details</h2>
        <p class="mt-3 leading-relaxed text-ink-soft">{{ gig.description }}</p>
        <dl class="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div class="rounded-xl bg-canvas p-3"><dt class="flex items-center gap-1.5 text-xs text-muted"><Clock class="size-3.5" />Delivery</dt><dd class="mt-1 font-semibold">{{ gig.deliveryDays }} days</dd></div>
          <div class="rounded-xl bg-canvas p-3"><dt class="flex items-center gap-1.5 text-xs text-muted"><RotateCcw class="size-3.5" />Revisions</dt><dd class="mt-1 font-semibold">{{ gig.revisions }}</dd></div>
          <div class="rounded-xl bg-canvas p-3"><dt class="flex items-center gap-1.5 text-xs text-muted"><MapPin class="size-3.5" />Location</dt><dd class="mt-1 font-semibold">{{ gig.travel ? 'At client' : 'Workshop' }}</dd></div>
        </dl>
        <div class="mt-5 flex flex-wrap gap-2"><span v-for="s in gig.skills" :key="s" class="rounded-lg bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">{{ s }}</span></div>
        <div v-if="gig.images.length" class="mt-5 grid grid-cols-4 gap-2"><img v-for="img in gig.images" :key="img" :src="img" alt="" class="aspect-square rounded-xl object-cover" /></div>
      </section>

      <section class="card p-5">
        <h2 class="font-semibold">Orders from this gig</h2>
        <RouterLink v-for="j in orders" :key="j.id" :to="`/artisan/bookings/${j.id}`" class="-mx-2 mt-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-canvas">
          <UserAvatar :name="CLIENTS[j.clientId].name" size="sm" />
          <span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">{{ j.service }}</span><span class="block text-xs text-muted">{{ CLIENTS[j.clientId].name }} · {{ naira(j.amount) }}</span></span>
          <StatusBadge :status="j.status" set="job" />
        </RouterLink>
        <p v-if="!orders.length" class="py-10 text-center text-sm text-muted">No orders yet. Share your profile link to get started.</p>
      </section>
    </div>

    <AppModal v-model="deleteOpen" title="Delete this gig?" size="sm">
      <div class="p-5">
        <p class="text-sm text-ink-soft">It will be removed from your profile and search. Existing bookings aren’t affected. Consider pausing it instead.</p>
        <div class="mt-5 grid grid-cols-2 gap-2"><AppButton variant="secondary" @click="deleteOpen = false">Keep it</AppButton><AppButton class="!bg-rose-600 hover:!bg-rose-700" @click="remove">Delete</AppButton></div>
      </div>
    </AppModal>
  </div>
</template>
