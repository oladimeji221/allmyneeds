<script setup>
import { ref, computed } from 'vue'
import { Search, SlidersHorizontal, Star } from 'lucide-vue-next'
import { ARTISANS, CATEGORIES, STATES } from '@/data/catalog'
import { useQueryFilters } from '@/lib/useQueryFilters'
import PageHero from '@/components/ui/PageHero.vue'
import ArtisanCard from '@/components/ArtisanCard.vue'
import FilterDrawer from '@/components/FilterDrawer.vue'
import FilterGroup from '@/components/FilterGroup.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'

const { filters, reset } = useQueryFilters({
  q: '', category: '', state: '', minRating: 0, available: false, verified: false, sort: 'recommended',
})
const drawer = ref(false)

const sorters = {
  recommended: (a, b) => b.rating * Math.log(b.reviews + 1) - a.rating * Math.log(a.reviews + 1),
  rating: (a, b) => b.rating - a.rating,
  priceLow: (a, b) => a.startingAt - b.startingAt,
  priceHigh: (a, b) => b.startingAt - a.startingAt,
  jobs: (a, b) => b.jobsDone - a.jobsDone,
}

const results = computed(() => {
  const q = filters.q.trim().toLowerCase()
  return ARTISANS.filter((a) =>
    (!q || [a.name, a.title, a.tagline, ...a.skills].join(' ').toLowerCase().includes(q)) &&
    (!filters.category || a.category === filters.category) &&
    (!filters.state || a.state === filters.state) &&
    a.rating >= filters.minRating &&
    (!filters.available || a.available) &&
    (!filters.verified || a.verified),
  ).sort(sorters[filters.sort])
})

const activeCategory = computed(() => CATEGORIES.find((c) => c.slug === filters.category))
</script>

<template>
  <PageHero
    :title="activeCategory ? `${activeCategory.name} artisans` : 'Hire trusted artisans'"
    subtitle="Every artisan is ID-checked and reviewed by real clients. Pay safely through escrow."
    :crumbs="[{ label: 'Hire artisans', to: activeCategory ? '/artisans' : null }, ...(activeCategory ? [{ label: activeCategory.name }] : [])]"
  />

  <!-- Category rail -->
  <div class="border-b border-line bg-white">
    <div class="container-x flex gap-2 overflow-x-auto py-3 [scrollbar-width:none]">
      <button class="chip shrink-0" :class="!filters.category && 'chip-active'" @click="filters.category = ''">All</button>
      <button v-for="c in CATEGORIES" :key="c.slug" class="chip shrink-0" :class="filters.category === c.slug && 'chip-active'" @click="filters.category = c.slug">
        <CategoryIcon :name="c.icon" class="size-3.5" /> {{ c.name }}
      </button>
    </div>
  </div>

  <div class="container-x grid gap-8 py-8 lg:grid-cols-[270px_1fr]">
    <FilterDrawer v-model:open="drawer" :result-count="results.length" @reset="reset">
      <FilterGroup title="Location">
        <select v-model="filters.state" class="input">
          <option value="">All states</option>
          <option v-for="s in STATES" :key="s">{{ s }}</option>
        </select>
      </FilterGroup>
      <FilterGroup title="Rating">
        <div class="grid gap-1.5">
          <label v-for="r in [0, 4.5, 4.7, 4.9]" :key="r" class="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-canvas">
            <input v-model.number="filters.minRating" type="radio" :value="r" class="accent-brand-600" />
            <template v-if="r"><Star class="size-4 fill-sun-400 text-sun-400" /> {{ r }} &amp; up</template>
            <template v-else>Any rating</template>
          </label>
        </div>
      </FilterGroup>
      <FilterGroup title="Availability">
        <div class="grid gap-3">
          <ToggleSwitch v-model="filters.available" label="Available now" />
          <ToggleSwitch v-model="filters.verified" label="ID verified only" />
        </div>
      </FilterGroup>
    </FilterDrawer>

    <div>
      <div class="flex flex-wrap items-center gap-3">
        <label class="relative min-w-60 flex-1">
          <Search class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input v-model="filters.q" type="search" class="input pl-10" placeholder="Search by name, skill or service" />
        </label>
        <button class="inline-flex h-[42px] items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold lg:hidden" @click="drawer = true">
          <SlidersHorizontal class="size-4" /> Filters
        </button>
        <select v-model="filters.sort" class="input w-auto" aria-label="Sort by">
          <option value="recommended">Recommended</option>
          <option value="rating">Highest rated</option>
          <option value="jobs">Most jobs done</option>
          <option value="priceLow">Price: low to high</option>
          <option value="priceHigh">Price: high to low</option>
        </select>
      </div>

      <p class="mt-5 mb-4 text-sm text-ink-soft"><span class="font-semibold text-ink">{{ results.length }}</span> artisans found</p>

      <div v-if="results.length" class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <ArtisanCard v-for="a in results" :key="a.id" :artisan="a" />
      </div>
      <EmptyState v-else title="No artisans match those filters" text="Try another category, widen the location, or lower the minimum rating." @reset="reset" />
    </div>
  </div>
</template>
