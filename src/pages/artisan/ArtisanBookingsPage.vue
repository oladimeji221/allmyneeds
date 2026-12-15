<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { CalendarDays, MapPin, Search } from 'lucide-vue-next'
import { CLIENTS } from '@/data/artisanAccount'
import { naira, timeAgo } from '@/lib/format'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'

const store = useArtisanJobsStore()
const route = useRoute()
const tabs = [
  { key: 'requests', label: 'Requests', match: ['request'] },
  { key: 'active', label: 'Active', match: ['accepted', 'funded', 'in_progress', 'awaiting_approval'] },
  { key: 'completed', label: 'Completed', match: ['completed'] },
  { key: 'declined', label: 'Declined', match: ['declined'] },
]
const tab = ref(tabs.some((t) => t.key === route.query.tab) ? route.query.tab : store.requests.length ? 'requests' : 'active')
const q = ref('')
const count = (t) => store.jobs.filter((j) => t.match.includes(j.status)).length
const list = computed(() => {
  const s = q.value.toLowerCase()
  return store.jobs
    .filter((j) => tabs.find((t) => t.key === tab.value).match.includes(j.status))
    .filter((j) => !s || `${j.service} ${CLIENTS[j.clientId].name} ${j.id}`.toLowerCase().includes(s))
    .sort((a, b) => new Date(a.scheduled) - new Date(b.scheduled))
})
const fmt = (iso) => new Date(iso).toLocaleString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
</script>

<template>
  <div>
    <DashTitle title="Bookings" subtitle="Requests from clients and jobs you’re working on." />

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card">
        <button v-for="t in tabs" :key="t.key" class="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap" :class="tab === t.key ? 'bg-brand-600 text-white' : 'text-ink-soft'" @click="tab = t.key">
          {{ t.label }}<span class="rounded-full px-1.5 text-[11px]" :class="tab === t.key ? 'bg-white/20' : t.key === 'requests' && count(t) ? 'bg-amber-400 text-amber-950' : 'bg-canvas'">{{ count(t) }}</span>
        </button>
      </div>
      <label class="relative w-full sm:w-64">
        <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <input v-model="q" type="search" placeholder="Search client or job" class="input h-10 py-0 pl-9" />
      </label>
    </div>

    <div class="mt-5 grid gap-3">
      <RouterLink v-for="j in list" :key="j.id" :to="`/artisan/bookings/${j.id}`" class="card flex flex-col gap-4 p-5 transition hover:border-brand-200 hover:shadow-lift sm:flex-row sm:items-center">
        <div class="flex min-w-0 flex-1 items-center gap-4">
          <UserAvatar :name="CLIENTS[j.clientId].name" size="md" :verified="CLIENTS[j.clientId].verified" />
          <div class="min-w-0">
            <p class="truncate font-semibold">{{ j.service }}</p>
            <p class="text-sm text-ink-soft">{{ CLIENTS[j.clientId].name }} · <span class="text-muted">{{ j.status === 'request' ? `requested ${timeAgo(j.created).toLowerCase()}` : j.id }}</span></p>
            <p class="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
              <span class="inline-flex items-center gap-1"><CalendarDays class="size-3.5" />{{ fmt(j.scheduled) }}</span>
              <span class="inline-flex items-center gap-1"><MapPin class="size-3.5" />{{ j.address }}</span>
            </p>
          </div>
        </div>
        <div class="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <p class="font-bold tabular">{{ naira(j.amount) }}</p>
          <StatusBadge :status="j.status" set="job" />
        </div>
      </RouterLink>
      <div v-if="!list.length" class="card py-14 text-center text-sm text-muted">Nothing here right now.</div>
    </div>
  </div>
</template>
