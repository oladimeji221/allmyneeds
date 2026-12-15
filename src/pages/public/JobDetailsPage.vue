<script setup>
import { computed } from 'vue'
import { MapPin, Clock, Users, Briefcase, GraduationCap, Timer, Building2, CheckCircle2, ShieldAlert, Share2, Wifi } from 'lucide-vue-next'
import { jobById, categoryBySlug, JOBS } from '@/data/catalog'
import { naira, timeAgo } from '@/lib/format'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SaveButton from '@/components/ui/SaveButton.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'
import JobCard from '@/components/JobCard.vue'
import NotFoundPage from './NotFoundPage.vue'

const props = defineProps({ id: String })
const job = computed(() => jobById(props.id))
const category = computed(() => job.value && categoryBySlug(job.value.category))
// Same category first, then everything else.
const similar = computed(() => {
  const others = JOBS.filter((j) => j.id !== props.id)
  const same = (j) => j.category === job.value?.category
  return [...others.filter(same), ...others.filter((j) => !same(j))].slice(0, 3)
})
const period = { month: 'per month', project: 'per project' }
</script>

<template>
  <NotFoundPage v-if="!job" />
  <div v-else>
    <PageHero :title="job.title" :crumbs="[{ label: 'Jobs', to: '/jobs' }, { label: category.name, to: { name: 'jobs', query: { category: category.slug } } }]">
      <template #actions>
        <div class="flex gap-2">
          <SaveButton type="job" :id="job.id" class="!size-11 !rounded-xl border border-line" />
          <button class="grid size-11 place-items-center rounded-xl border border-line bg-white text-ink-soft hover:text-brand-600" aria-label="Share"><Share2 class="size-4" /></button>
          <AppButton :to="{ name: 'job-apply', params: { id: job.id } }">Apply now</AppButton>
        </div>
      </template>
    </PageHero>

    <div class="container-x grid gap-8 py-8 lg:grid-cols-[1fr_340px]">
      <div class="space-y-6">
        <div class="card p-6">
          <div class="flex flex-wrap items-center gap-4">
            <span class="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><CategoryIcon :name="category.icon" class="size-6" /></span>
            <div class="flex-1">
              <p class="font-semibold">{{ job.company }}</p>
              <p class="flex flex-wrap items-center gap-x-3 text-sm text-muted">
                <span class="inline-flex items-center gap-1"><component :is="job.remote ? Wifi : MapPin" class="size-4" />{{ job.remote ? 'Remote' : `${job.city}, ${job.state}` }}</span>
                <span class="inline-flex items-center gap-1"><Clock class="size-4" />Posted {{ timeAgo(job.posted).toLowerCase() }}</span>
              </p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span v-if="job.featured" class="rounded-md bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">Featured</span>
              <span v-if="job.urgent" class="rounded-md bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600">Immediate start</span>
            </div>
          </div>
          <dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div v-for="s in [
              { k: 'Job type', v: job.type, i: Briefcase },
              { k: 'Level', v: job.level, i: Users },
              { k: 'Experience', v: job.experienceYears + '+ years', i: Timer },
              { k: 'Qualification', v: job.qualification, i: GraduationCap },
            ]" :key="s.k" class="rounded-xl bg-canvas p-3.5">
              <dt class="flex items-center gap-1.5 text-xs text-muted"><component :is="s.i" class="size-3.5" />{{ s.k }}</dt>
              <dd class="mt-1 text-sm font-semibold">{{ s.v }}</dd>
            </div>
          </dl>
        </div>

        <article class="card space-y-6 p-6">
          <section>
            <h2 class="font-semibold">About the role</h2>
            <p class="mt-2 leading-relaxed text-ink-soft">{{ job.description }}</p>
          </section>
          <section>
            <h2 class="font-semibold">Responsibilities</h2>
            <ul class="mt-3 space-y-2.5 text-ink-soft">
              <li v-for="r in job.responsibilities" :key="r" class="flex gap-2.5"><CheckCircle2 class="mt-0.5 size-5 shrink-0 text-brand-500" />{{ r }}</li>
            </ul>
          </section>
          <section>
            <h2 class="font-semibold">Requirements</h2>
            <ul class="mt-3 space-y-2.5 text-ink-soft">
              <li v-for="r in job.requirements" :key="r" class="flex gap-2.5"><span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-ink-soft" />{{ r }}</li>
            </ul>
          </section>
          <section class="rounded-xl bg-canvas p-4">
            <h2 class="flex items-center gap-2 text-sm font-semibold"><Building2 class="size-4" /> About {{ job.company }}</h2>
            <p class="mt-1.5 text-sm text-ink-soft">{{ job.about }}</p>
          </section>
        </article>
      </div>

      <aside class="space-y-4">
        <div class="card sticky top-28 p-6">
          <p class="text-sm text-muted">Pay</p>
          <p class="mt-1 text-2xl font-extrabold tabular">{{ naira(job.salaryMin) }} – {{ naira(job.salaryMax) }}</p>
          <p class="text-sm text-muted">{{ period[job.period] }}<template v-if="job.negotiable"> · negotiable</template></p>
          <p class="mt-4 flex items-center gap-2 text-sm text-ink-soft"><Users class="size-4 text-brand-500" /> {{ job.applicants }} people have applied</p>
          <AppButton :to="{ name: 'job-apply', params: { id: job.id } }" size="lg" block class="mt-5">Apply now</AppButton>
          <div class="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-xs text-amber-800">
            <ShieldAlert class="size-5 shrink-0" />
            <p>Never pay an employer to get a job. Report anyone who asks for money to apply.</p>
          </div>
        </div>
      </aside>
    </div>

    <section class="container-x pt-8">
      <h2 class="text-xl font-bold tracking-tight">Similar jobs</h2>
      <div class="mt-5 grid gap-3">
        <JobCard v-for="j in similar" :key="j.id" :job="j" />
      </div>
    </section>
  </div>
</template>
