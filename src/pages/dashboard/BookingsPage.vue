<script setup>
import { ref, computed } from 'vue'
import { CalendarDays, MapPin, Search } from 'lucide-vue-next'
import { BOOKINGS, BOOKING_STATUSES } from '@/data/account'
import { artisanById } from '@/data/catalog'
import { naira } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'

const tabs = [
  { key: 'active', label: 'Active', match: ['pending', 'confirmed', 'in_progress'] },
  { key: 'completed', label: 'Completed', match: ['completed'] },
  { key: 'cancelled', label: 'Cancelled', match: ['cancelled'] },
  { key: 'all', label: 'All', match: Object.keys(BOOKING_STATUSES) },
]
const tab = ref('active')
const q = ref('')
const count = (t) => BOOKINGS.filter((b) => t.match.includes(b.status)).length
const list = computed(() => {
  const s = q.value.toLowerCase()
  return BOOKINGS.filter((b) => tabs.find((t) => t.key === tab.value).match.includes(b.status))
    .filter((b) => !s || `${b.service} ${artisanById(b.artisanId).name} ${b.id}`.toLowerCase().includes(s))
})
const fmt = (iso) => new Date(iso).toLocaleString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
</script>

<template>
  <div>
    <DashTitle title="Bookings" subtitle="Track every job from request to payment release.">
      <AppButton to="/artisans">Book an artisan</AppButton>
    </DashTitle>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card">
        <button v-for="t in tabs" :key="t.key" class="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap" :class="tab === t.key ? 'bg-brand-600 text-white' : 'text-ink-soft'" @click="tab = t.key">
          {{ t.label }}<span class="rounded-full px-1.5 text-[11px]" :class="tab === t.key ? 'bg-white/20' : 'bg-canvas'">{{ count(t) }}</span>
        </button>
      </div>
      <label class="relative w-full sm:w-64">
        <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <input v-model="q" type="search" placeholder="Search bookings" class="input h-10 py-0 pl-9" />
      </label>
    </div>

    <div class="mt-5 grid gap-3">
      <RouterLink v-for="b in list" :key="b.id" :to="`/dashboard/bookings/${b.id}`" class="card flex flex-col gap-4 p-5 transition hover:border-brand-200 hover:shadow-lift sm:flex-row sm:items-center">
        <div class="flex min-w-0 flex-1 items-center gap-4">
          <UserAvatar :name="artisanById(b.artisanId).name" size="md" :verified="artisanById(b.artisanId).verified" />
          <div class="min-w-0">
            <p class="truncate font-semibold">{{ b.service }}</p>
            <p class="text-sm text-ink-soft">{{ artisanById(b.artisanId).name }} · <span class="text-muted">{{ b.id }}</span></p>
            <p class="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
              <span class="inline-flex items-center gap-1"><CalendarDays class="size-3.5" />{{ fmt(b.scheduled) }}</span>
              <span class="inline-flex items-center gap-1"><MapPin class="size-3.5" />{{ b.address.split(',').slice(-2).join(',').trim() }}</span>
            </p>
          </div>
        </div>
        <div class="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <p class="font-bold tabular">{{ naira(b.amount) }}</p>
          <StatusBadge :status="b.status" />
        </div>
      </RouterLink>
      <div v-if="!list.length" class="card py-14 text-center text-sm text-muted">No bookings here yet.</div>
    </div>
  </div>
</template>
