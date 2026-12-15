<script setup>
import { ref, computed } from 'vue'
import { Search, SlidersHorizontal, MapPin, Bell } from 'lucide-vue-next'
import { JOBS, CATEGORIES, STATES, JOB_TYPES, EXPERIENCE_LEVELS } from '@/data/catalog'
import { useQueryFilters } from '@/lib/useQueryFilters'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'
import JobCard from '@/components/JobCard.vue'
import FilterDrawer from '@/components/FilterDrawer.vue'
import FilterGroup from '@/components/FilterGroup.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const { filters, reset } = useQueryFilters({
  q: '', state: '', category: '', types: [], levels: [], remote: false, minPay: 0, sort: 'recent',
})
const drawer = ref(false)

function toggle(list, v) {
  const i = filters[list].indexOf(v)
  i === -1 ? filters[list].push(v) : filters[list].splice(i, 1)
}

const results = computed(() => {
  const q = filters.q.trim().toLowerCase()
  const list = JOBS.filter((j) =>
    (!q || [j.title, j.company, j.summary].join(' ').toLowerCase().includes(q)) &&
    (!filters.state || j.state === filters.state) &&
    (!filters.category || j.category === filters.category) &&
    (!filters.types.length || filters.types.includes(j.type)) &&
    (!filters.levels.length || filters.levels.includes(j.level)) &&
    (!filters.remote || j.remote) &&
    j.salaryMax >= filters.minPay,
  )
  return filters.sort === 'pay'
    ? list.sort((a, b) => b.salaryMax - a.salaryMax)
    : list.sort((a, b) => new Date(b.posted) - new Date(a.posted))
})

const counts = computed(() => Object.fromEntries(JOB_TYPES.map((t) => [t, JOBS.filter((j) => j.type === t).length])))
</script>

<template>
  <PageHero title="Find your next job" subtitle="Full-time roles, contracts and one-off gigs from verified employers and homeowners." :crumbs="[{ label: 'Jobs' }]">
    <template #actions><AppButton to="/post-job">Post a job</AppButton></template>
  </PageHero>

  <div class="container-x grid gap-8 py-8 lg:grid-cols-[270px_1fr]">
    <FilterDrawer v-model:open="drawer" :result-count="results.length" @reset="reset">
      <FilterGroup title="Category">
        <select v-model="filters.category" class="input">
          <option value="">All categories</option>
          <option v-for="c in CATEGORIES" :key="c.slug" :value="c.slug">{{ c.name }}</option>
        </select>
      </FilterGroup>
      <FilterGroup title="Job type">
        <label v-for="t in JOB_TYPES" :key="t" class="flex cursor-pointer items-center justify-between rounded-lg px-1 py-1.5 text-sm hover:bg-canvas">
          <span class="flex items-center gap-2.5"><input type="checkbox" class="size-4 rounded accent-brand-600" :checked="filters.types.includes(t)" @change="toggle('types', t)" />{{ t }}</span>
          <span class="text-xs text-muted tabular">{{ counts[t] }}</span>
        </label>
      </FilterGroup>
      <FilterGroup title="Experience level">
        <label v-for="l in EXPERIENCE_LEVELS" :key="l" class="flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm hover:bg-canvas">
          <input type="checkbox" class="size-4 rounded accent-brand-600" :checked="filters.levels.includes(l)" @change="toggle('levels', l)" />{{ l }}
        </label>
      </FilterGroup>
      <FilterGroup title="Minimum pay">
        <input v-model.number="filters.minPay" type="range" min="0" max="500000" step="25000" class="w-full accent-brand-600" />
        <p class="mt-1 text-xs text-muted">At least <span class="font-semibold text-ink tabular">₦{{ filters.minPay.toLocaleString() }}</span></p>
      </FilterGroup>
      <FilterGroup title="Work style">
        <ToggleSwitch v-model="filters.remote" label="Remote only" />
      </FilterGroup>
    </FilterDrawer>

    <div>
      <form class="card flex flex-col gap-2 p-2 sm:flex-row" @submit.prevent>
        <label class="flex flex-1 items-center gap-2 px-3">
          <Search class="size-4 shrink-0 text-muted" />
          <input v-model="filters.q" type="search" class="h-10 w-full bg-transparent text-sm outline-none" placeholder="Job title, company or keyword" />
        </label>
        <label class="flex items-center gap-2 border-line px-3 sm:w-48 sm:border-l">
          <MapPin class="size-4 shrink-0 text-muted" />
          <select v-model="filters.state" class="h-10 w-full bg-transparent text-sm outline-none" aria-label="State">
            <option value="">All Nigeria</option>
            <option v-for="s in STATES" :key="s">{{ s }}</option>
          </select>
        </label>
      </form>

      <div class="mt-5 mb-4 flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-ink-soft"><span class="font-semibold text-ink">{{ results.length }}</span> jobs found</p>
        <div class="flex items-center gap-2">
          <button class="inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold lg:hidden" @click="drawer = true"><SlidersHorizontal class="size-4" /> Filters</button>
          <select v-model="filters.sort" class="input h-9 w-auto py-0" aria-label="Sort">
            <option value="recent">Most recent</option>
            <option value="pay">Highest pay</option>
          </select>
        </div>
      </div>

      <div v-if="results.length" class="grid gap-3">
        <JobCard v-for="j in results" :key="j.id" :job="j" />
      </div>
      <EmptyState v-else title="No jobs match your search" text="Try fewer filters or a different location." @reset="reset" />

      <div class="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-brand-300 bg-brand-50 p-5 sm:flex-row">
        <p class="flex items-center gap-3 text-sm"><Bell class="size-5 text-brand-600" /> Get new jobs that match these filters sent to your email.</p>
        <AppButton to="/register" size="sm">Create job alert</AppButton>
      </div>
    </div>
  </div>
</template>
