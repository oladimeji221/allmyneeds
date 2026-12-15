<script setup>
import { ref, computed } from 'vue'
import { ArrowLeft, Eye, Users, MapPin, Clock, MessageCircle, Star, CheckCircle2, XCircle, Lock } from 'lucide-vue-next'
import { MY_JOBS } from '@/data/account'
import { artisanById, categoryBySlug } from '@/data/catalog'
import { naira, timeAgo } from '@/lib/format'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import StarRating from '@/components/ui/StarRating.vue'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({ id: String })
const job = ref(MY_JOBS.find((j) => j.id === props.id))
const filter = ref('all')
const applicants = computed(() => job.value.applicants
  .map((a) => ({ ...a, artisan: artisanById(a.artisanId), ref: a }))
  .filter((a) => filter.value === 'all' || a.status === filter.value))

const hireTarget = ref(null)
const hireOpen = ref(false)
const closeOpen = ref(false)
const askHire = (a) => { hireTarget.value = a; hireOpen.value = true }
function hire() {
  job.value.applicants.forEach((a) => (a.status = a === hireTarget.value.ref ? 'hired' : a.status === 'hired' ? 'shortlisted' : a.status))
  job.value.status = 'in_progress'
  hireOpen.value = false
}
const shortlist = (a) => (a.ref.status = a.ref.status === 'shortlisted' ? 'new' : 'shortlisted')
const decline = (a) => (a.ref.status = 'declined')
function closeJob() {
  job.value.status = 'closed'
  closeOpen.value = false
}
</script>

<template>
  <div v-if="!job" class="card py-16 text-center"><p class="font-semibold">Job not found</p><AppButton to="/dashboard/jobs" variant="secondary" class="mt-4">Back</AppButton></div>
  <div v-else>
    <RouterLink to="/dashboard/jobs" class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><ArrowLeft class="size-4" /> My jobs</RouterLink>
    <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div class="flex items-center gap-2"><h1 class="text-2xl font-bold tracking-tight">{{ job.title }}</h1><StatusBadge :status="job.status" /></div>
        <p class="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
          <span>{{ categoryBySlug(job.category).name }}</span>
          <span class="inline-flex items-center gap-1"><MapPin class="size-4" />{{ job.city }}, {{ job.state }}</span>
          <span class="inline-flex items-center gap-1"><Clock class="size-4" />Posted {{ timeAgo(job.posted).toLowerCase() }}</span>
        </p>
      </div>
      <AppButton v-if="job.status !== 'closed'" variant="secondary" size="sm" @click="closeOpen = true">Close job</AppButton>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section>
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-semibold">Applicants ({{ job.applicants.length }})</h2>
          <div class="flex gap-1.5">
            <button v-for="f in [['all', 'All'], ['shortlisted', 'Shortlisted'], ['new', 'New']]" :key="f[0]" class="chip" :class="filter === f[0] && 'chip-active'" @click="filter = f[0]">{{ f[1] }}</button>
          </div>
        </div>

        <div class="grid gap-3">
          <article v-for="a in applicants" :key="a.artisanId" class="card p-5" :class="a.status === 'declined' && 'opacity-60'">
            <div class="flex flex-wrap items-start gap-4">
              <UserAvatar :name="a.artisan.name" size="md" :verified="a.artisan.verified" />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <RouterLink :to="`/artisans/${a.artisan.id}`" class="font-semibold hover:text-brand-700">{{ a.artisan.name }}</RouterLink>
                  <StatusBadge :status="a.status" />
                </div>
                <p class="text-sm text-ink-soft">{{ a.artisan.title }}</p>
                <div class="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted"><StarRating :rating="a.artisan.rating" :reviews="a.artisan.reviews" /><span>{{ a.artisan.jobsDone }} jobs done</span><span>Applied {{ timeAgo(a.at).toLowerCase() }}</span></div>
              </div>
              <div class="text-right">
                <p class="text-lg font-bold tabular">{{ naira(a.quote) }}</p>
                <p class="text-xs text-muted">~{{ a.days }} days</p>
              </div>
            </div>
            <p class="mt-4 rounded-xl bg-canvas p-3.5 text-sm text-ink-soft">“{{ a.note }}”</p>
            <div v-if="a.status !== 'declined' && job.status !== 'closed'" class="mt-4 flex flex-wrap gap-2">
              <AppButton v-if="a.status !== 'hired'" size="sm" @click="askHire(a)">Hire {{ a.artisan.name.split(' ')[0] }}</AppButton>
              <AppButton size="sm" variant="secondary" to="/dashboard/messages"><MessageCircle class="size-4" /> Message</AppButton>
              <AppButton v-if="a.status !== 'hired'" size="sm" variant="ghost" @click="shortlist(a)"><Star class="size-4" :class="a.status === 'shortlisted' && 'fill-sun-400 text-sun-400'" />{{ a.status === 'shortlisted' ? 'Shortlisted' : 'Shortlist' }}</AppButton>
              <AppButton v-if="a.status !== 'hired'" size="sm" variant="ghost" class="!text-muted" @click="decline(a)"><XCircle class="size-4" /> Decline</AppButton>
            </div>
          </article>
          <div v-if="!applicants.length" class="card py-14 text-center text-sm text-muted">No applicants {{ filter !== 'all' ? 'in this filter' : 'yet. Artisans usually respond within a few hours' }}.</div>
        </div>
      </section>

      <aside class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div class="card p-4"><p class="flex items-center gap-1.5 text-xs text-muted"><Eye class="size-3.5" /> Views</p><p class="mt-1 text-xl font-bold tabular">{{ job.views }}</p></div>
          <div class="card p-4"><p class="flex items-center gap-1.5 text-xs text-muted"><Users class="size-3.5" /> Applicants</p><p class="mt-1 text-xl font-bold tabular">{{ job.applicants.length }}</p></div>
        </div>
        <div class="card p-5">
          <p class="text-xs text-muted">Budget</p>
          <p class="text-lg font-bold tabular">{{ naira(job.budgetMin) }} – {{ naira(job.budgetMax) }}</p>
          <h3 class="mt-4 text-sm font-semibold">Description</h3>
          <p class="mt-1 text-sm leading-relaxed text-ink-soft">{{ job.description }}</p>
        </div>
      </aside>
    </div>

    <AppModal v-model="hireOpen" title="Hire this artisan?" size="sm">
      <div v-if="hireTarget" class="p-5">
        <div class="flex items-center gap-3 rounded-xl bg-canvas p-4">
          <UserAvatar :name="hireTarget.artisan.name" size="md" />
          <div class="flex-1"><p class="font-semibold">{{ hireTarget.artisan.name }}</p><p class="text-xs text-muted">~{{ hireTarget.days }} days</p></div>
          <p class="font-bold tabular">{{ naira(hireTarget.quote) }}</p>
        </div>
        <p class="mt-4 flex gap-2 text-sm text-ink-soft"><Lock class="mt-0.5 size-4 shrink-0 text-mint-500" /> You’ll fund escrow next. {{ hireTarget.artisan.name.split(' ')[0] }} is only paid when you approve the work.</p>
        <AppButton block class="mt-5" @click="hire"><CheckCircle2 class="size-4" /> Confirm &amp; hire</AppButton>
      </div>
    </AppModal>

    <AppModal v-model="closeOpen" title="Close this job?" size="sm">
      <div class="p-5">
        <p class="text-sm text-ink-soft">It will stop accepting new applications. Applicants will be notified.</p>
        <div class="mt-5 grid grid-cols-2 gap-2"><AppButton variant="secondary" @click="closeOpen = false">Cancel</AppButton><AppButton @click="closeJob">Close job</AppButton></div>
      </div>
    </AppModal>
  </div>
</template>
