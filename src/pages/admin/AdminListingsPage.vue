<script setup>
import { computed } from 'vue'
import { Search, Star, EyeOff, Eye, ExternalLink, Flag } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { useQueryFilters } from '@/lib/useQueryFilters'
import { JOBS, LISTINGS, gigById } from '@/data/catalog'
import { MY_GIGS } from '@/data/artisanAccount'
import { ADMIN_FLAGS, categoryName } from '@/data/admin'
import { naira, timeAgo } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import DataTable from '@/components/admin/DataTable.vue'
import SegTabs from '@/components/admin/SegTabs.vue'

const admin = useAdminStore()
const { filters } = useQueryFilters({ tab: 'jobs', q: '', show: 'all' })

// One shape for the three kinds of public content.
// TODO(phase: API): /api/admin/listings?kind=…
const flaggedGig = ADMIN_FLAGS.find((f) => f.kind === 'gig')
const SOURCES = {
  jobs: JOBS.map((j) => ({ id: j.id, title: j.title, owner: j.company, category: categoryName(j.category), price: j.salaryMax ? `${naira(j.salaryMin)}–${naira(j.salaryMax)}` : naira(j.salaryMin), posted: j.posted, featured: j.featured, extra: `${j.applicants} applicants`, to: `/jobs/${j.id}` })),
  gigs: [
    ...MY_GIGS.map((g) => ({ id: g.id, title: g.title, owner: 'Oladimeji Emilolorun', category: categoryName(g.category), price: `From ${naira(g.price)}`, posted: g.created, featured: false, extra: `${g.stats.orders} orders`, to: gigById(g.id) ? `/gigs/${g.id}` : null, paused: g.status === 'paused' })),
    { id: 'full-house-rewiring', title: flaggedGig.title, owner: admin.userById(flaggedGig.subjectId).name, category: 'Electrical', price: 'From ₦5,000', posted: new Date(Date.now() - 9 * 86_400_000).toISOString(), featured: false, extra: '2 orders', to: null },
  ],
  marketplace: LISTINGS.map((l) => ({ id: l.id, title: l.title, owner: l.seller, category: l.category[0].toUpperCase() + l.category.slice(1), price: naira(l.price), posted: l.posted, featured: false, extra: l.kind === 'want' ? 'Wanted' : l.condition, to: `/marketplace/${l.id}` })),
}
// Overlay moderation state from the store (featured / hidden / removed / reports).
const withState = (r) => {
  const s = admin.listingState[r.id] ?? {}
  const reports = s.reports ?? 0
  return { ...r, featured: s.featured ?? r.featured, status: s.status ?? (r.paused ? 'paused' : 'active'), reports }
}
const tabs = computed(() => [
  { key: 'jobs', label: 'Jobs', count: SOURCES.jobs.length },
  { key: 'gigs', label: 'Gigs', count: SOURCES.gigs.length },
  { key: 'marketplace', label: 'Marketplace', count: SOURCES.marketplace.length },
])
const rows = computed(() => {
  const q = filters.q.toLowerCase()
  return (SOURCES[filters.tab] ?? SOURCES.jobs).map(withState).filter((r) =>
    (!q || r.title.toLowerCase().includes(q) || r.owner.toLowerCase().includes(q)) &&
    (filters.show === 'all' || (filters.show === 'reported' ? r.reports > 0 : filters.show === 'featured' ? r.featured : r.status === filters.show)))
})

const columns = [
  { key: 'title', label: 'Listing', sort: (r) => r.title },
  { key: 'category', label: 'Category', hide: 'lg' },
  { key: 'price', label: 'Price', hide: 'md' },
  { key: 'posted', label: 'Posted', hide: 'xl', sort: (r) => new Date(r.posted).getTime() },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: '', align: 'right' },
]
const toggle = (r, patch, label) => admin.setListing(r.id, patch, `${label}: ${r.title}`)
</script>

<template>
  <div>
    <DashTitle title="Listings" subtitle="Jobs, artisan gigs and marketplace posts that are public on the site." />

    <div class="card">
      <div class="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <SegTabs v-model="filters.tab" :tabs="tabs" />
        <div class="ml-auto flex w-full gap-2 sm:w-auto">
          <label class="relative min-w-0 flex-1 sm:w-56">
            <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input v-model.trim="filters.q" type="search" placeholder="Title or owner" class="input !h-10 !pl-9" aria-label="Search listings" />
          </label>
          <select v-model="filters.show" class="input !h-10 !w-auto" aria-label="Show">
            <option value="all">All</option><option value="reported">Reported</option><option value="featured">Featured</option><option value="hidden">Hidden</option><option value="removed">Removed</option>
          </select>
        </div>
      </div>

      <DataTable :columns="columns" :rows="rows" initial-sort="posted" :reset-key="JSON.stringify(filters)">
        <template #title="{ row }">
          <div class="min-w-0 max-w-sm">
            <p class="flex items-center gap-1.5 font-medium"><Star v-if="row.featured" class="size-3.5 shrink-0 fill-sun-400 text-sun-400" /><span class="truncate">{{ row.title }}</span></p>
            <p class="truncate text-xs text-muted">{{ row.owner }} · {{ row.extra }}</p>
            <p v-if="row.reports" class="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-rose-600"><Flag class="size-3" /> {{ row.reports }} report{{ row.reports > 1 ? 's' : '' }}</p>
          </div>
        </template>
        <template #category="{ row }"><span class="text-ink-soft">{{ row.category }}</span></template>
        <template #price="{ row }"><span class="whitespace-nowrap tabular">{{ row.price }}</span></template>
        <template #posted="{ row }"><span class="text-ink-soft">{{ timeAgo(row.posted) }}</span></template>
        <template #status="{ row }"><StatusBadge set="admin" :status="row.status" /></template>
        <template #actions="{ row }">
          <div class="flex justify-end gap-1">
            <button v-if="row.status === 'active'" class="grid size-8 place-items-center rounded-lg hover:bg-canvas" :aria-label="row.featured ? 'Unfeature' : 'Feature'" :title="row.featured ? 'Remove from featured' : 'Feature on the home page'" @click="toggle(row, { featured: !row.featured }, row.featured ? 'Unfeatured listing' : 'Featured listing')">
              <Star class="size-4" :class="row.featured ? 'fill-sun-400 text-sun-400' : 'text-muted'" />
            </button>
            <button v-if="row.status === 'active' || row.status === 'paused'" class="grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink" aria-label="Hide" title="Hide from the site" @click="toggle(row, { status: 'hidden', featured: false }, 'Hid listing')"><EyeOff class="size-4" /></button>
            <button v-else class="grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink" aria-label="Restore" title="Put back on the site" @click="toggle(row, { status: 'active' }, 'Restored listing')"><Eye class="size-4" /></button>
            <RouterLink v-if="row.to" :to="row.to" target="_blank" class="grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink" aria-label="View on site" title="View on site"><ExternalLink class="size-4" /></RouterLink>
          </div>
        </template>
        <template #empty><p class="text-sm text-muted">No listings match.</p></template>
      </DataTable>
    </div>
  </div>
</template>
