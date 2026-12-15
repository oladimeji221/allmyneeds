<script setup>
import { ref, reactive, computed } from 'vue'
import { Search, SlidersHorizontal, Plus, X, ImagePlus, CheckCircle2 } from 'lucide-vue-next'
import { LISTINGS, LISTING_CATEGORIES, STATES } from '@/data/catalog'
import { useQueryFilters } from '@/lib/useQueryFilters'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ListingCard from '@/components/ListingCard.vue'
import FilterDrawer from '@/components/FilterDrawer.vue'
import FilterGroup from '@/components/FilterGroup.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const { filters, reset } = useQueryFilters({
  q: '', kind: '', category: '', state: '', condition: '', min: 0, max: 0, sort: 'recent',
})
const drawer = ref(false)

const results = computed(() => {
  const q = filters.q.trim().toLowerCase()
  const list = LISTINGS.filter((l) =>
    (!q || [l.title, l.description, l.seller].join(' ').toLowerCase().includes(q)) &&
    (!filters.kind || l.kind === filters.kind) &&
    (!filters.category || l.category === filters.category) &&
    (!filters.state || l.state === filters.state) &&
    (!filters.condition || l.condition === filters.condition) &&
    (!filters.min || l.price >= filters.min) &&
    (!filters.max || l.price <= filters.max),
  )
  const sorts = {
    recent: (a, b) => new Date(b.posted) - new Date(a.posted),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }
  return list.sort(sorts[filters.sort])
})

// ---- Create listing modal (client-side only for now) ----
const modal = ref(false)
const created = ref(false)
const draft = reactive({ kind: 'offer', title: '', category: '', price: '', state: '', description: '', images: [] })
function addImages(e) {
  for (const f of e.target.files) draft.images.push({ name: f.name, url: URL.createObjectURL(f) })
}
function removeImage(i) {
  URL.revokeObjectURL(draft.images[i].url)
  draft.images.splice(i, 1)
}
function closeModal() {
  modal.value = false
  created.value = false
}
function submitListing() {
  // TODO(phase: API): POST /api/listings
  created.value = true
}
</script>

<template>
  <PageHero title="Marketplace" subtitle="Buy, sell and request products and services from people near you." :crumbs="[{ label: 'Marketplace' }]">
    <template #actions><AppButton @click="modal = true"><Plus class="size-4" /> Create listing</AppButton></template>
  </PageHero>

  <div class="container-x grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
    <FilterDrawer v-model:open="drawer" :result-count="results.length" @reset="reset">
      <FilterGroup title="Category">
        <div class="grid gap-1">
          <button class="rounded-lg px-2.5 py-1.5 text-left text-sm" :class="!filters.category ? 'bg-brand-50 font-semibold text-brand-700' : 'hover:bg-canvas'" @click="filters.category = ''">All categories</button>
          <button v-for="c in LISTING_CATEGORIES" :key="c.slug" class="rounded-lg px-2.5 py-1.5 text-left text-sm" :class="filters.category === c.slug ? 'bg-brand-50 font-semibold text-brand-700' : 'hover:bg-canvas'" @click="filters.category = c.slug">{{ c.name }}</button>
        </div>
      </FilterGroup>
      <FilterGroup title="Price (₦)">
        <div class="grid grid-cols-2 gap-2">
          <input v-model.number="filters.min" type="number" min="0" class="input" placeholder="Min" />
          <input v-model.number="filters.max" type="number" min="0" class="input" placeholder="Max" />
        </div>
      </FilterGroup>
      <FilterGroup title="Condition">
        <div class="flex flex-wrap gap-2">
          <button v-for="c in ['', 'New', 'Used', 'Service']" :key="c" class="chip" :class="filters.condition === c && 'chip-active'" @click="filters.condition = c">{{ c || 'Any' }}</button>
        </div>
      </FilterGroup>
      <FilterGroup title="Location">
        <select v-model="filters.state" class="input">
          <option value="">All states</option>
          <option v-for="s in STATES" :key="s">{{ s }}</option>
        </select>
      </FilterGroup>
    </FilterDrawer>

    <div>
      <div class="flex flex-wrap items-center gap-3">
        <div class="flex rounded-xl bg-white p-1 shadow-card">
          <button v-for="k in [['', 'All'], ['offer', 'For sale'], ['want', 'Wanted']]" :key="k[0]" class="rounded-lg px-3.5 py-1.5 text-sm font-medium" :class="filters.kind === k[0] ? 'bg-brand-600 text-white' : 'text-ink-soft'" @click="filters.kind = k[0]">{{ k[1] }}</button>
        </div>
        <label class="relative min-w-52 flex-1">
          <Search class="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input v-model="filters.q" type="search" class="input pl-10" placeholder="Search the marketplace" />
        </label>
        <button class="inline-flex h-[42px] items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold lg:hidden" @click="drawer = true"><SlidersHorizontal class="size-4" /> Filters</button>
        <select v-model="filters.sort" class="input w-auto" aria-label="Sort">
          <option value="recent">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>

      <p class="mt-5 mb-4 text-sm text-ink-soft"><span class="font-semibold text-ink">{{ results.length }}</span> listings</p>
      <div v-if="results.length" class="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        <ListingCard v-for="l in results" :key="l.id" :listing="l" />
      </div>
      <EmptyState v-else title="Nothing here yet" text="Try a different filter, or post a ‘Wanted’ listing so sellers can find you." @reset="reset" />
    </div>
  </div>

  <!-- Create listing modal -->
  <Teleport to="body">
    <Transition enter-from-class="opacity-0" leave-to-class="opacity-0" enter-active-class="transition" leave-active-class="transition">
      <div v-if="modal" class="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/50 p-4 backdrop-blur-sm" @click.self="closeModal">
        <div class="w-full max-w-xl rounded-2xl bg-white shadow-lift" role="dialog" aria-modal="true" aria-labelledby="new-listing-title">
          <div class="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 id="new-listing-title" class="font-semibold">Create a listing</h2>
            <button class="grid size-9 place-items-center rounded-lg hover:bg-canvas" aria-label="Close" @click="closeModal"><X class="size-5" /></button>
          </div>

          <div v-if="created" class="flex flex-col items-center p-10 text-center">
            <CheckCircle2 class="size-12 text-mint-500" />
            <h3 class="mt-4 text-lg font-semibold">Listing submitted</h3>
            <p class="mt-1 text-sm text-ink-soft">It will go live after a quick review, usually within an hour.</p>
            <AppButton class="mt-6" @click="closeModal">Done</AppButton>
          </div>

          <form v-else class="space-y-4 p-6" @submit.prevent="submitListing">
            <div class="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-1">
              <button v-for="k in [['offer', 'I have an offer'], ['want', 'I’m looking for']]" :key="k[0]" type="button" class="rounded-lg py-2 text-sm font-semibold" :class="draft.kind === k[0] ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-soft'" @click="draft.kind = k[0]">{{ k[1] }}</button>
            </div>
            <div><label class="label" for="l-title">Title</label><input id="l-title" v-model="draft.title" required class="input" :placeholder="draft.kind === 'offer' ? 'e.g. HP EliteBook 840, 16GB RAM' : 'e.g. Looking for a used Toyota Corolla'" /></div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div><label class="label" for="l-cat">Category</label>
                <select id="l-cat" v-model="draft.category" required class="input"><option value="" disabled>Select…</option><option v-for="c in LISTING_CATEGORIES" :key="c.slug" :value="c.slug">{{ c.name }}</option></select></div>
              <div><label class="label" for="l-price">{{ draft.kind === 'offer' ? 'Price' : 'Budget' }} (₦)</label><input id="l-price" v-model="draft.price" required type="number" min="0" class="input tabular" /></div>
            </div>
            <div><label class="label" for="l-state">Location</label>
              <select id="l-state" v-model="draft.state" required class="input"><option value="" disabled>Select state…</option><option v-for="s in STATES" :key="s">{{ s }}</option></select></div>
            <div><label class="label" for="l-desc">Description</label><textarea id="l-desc" v-model="draft.description" rows="3" class="input" /></div>
            <div>
              <span class="label">Photos</span>
              <div class="flex flex-wrap gap-2">
                <div v-for="(img, i) in draft.images" :key="img.url" class="relative size-20 overflow-hidden rounded-xl">
                  <img :src="img.url" :alt="img.name" class="size-full object-cover" />
                  <button type="button" class="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-ink/70 text-white" aria-label="Remove photo" @click="removeImage(i)"><X class="size-3" /></button>
                </div>
                <label class="grid size-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-muted hover:border-brand-400 hover:text-brand-600">
                  <ImagePlus class="size-6" /><input type="file" accept="image/*" multiple class="sr-only" @change="addImages" />
                </label>
              </div>
            </div>
            <AppButton type="submit" block size="lg">Publish listing</AppButton>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
