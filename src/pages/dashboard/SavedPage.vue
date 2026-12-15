<script setup>
import { ref, computed } from 'vue'
import { Heart } from 'lucide-vue-next'
import { artisanById, jobById, listingById } from '@/data/catalog'
import { useSavedStore } from '@/stores/saved'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import ArtisanCard from '@/components/ArtisanCard.vue'
import JobCard from '@/components/JobCard.vue'
import ListingCard from '@/components/ListingCard.vue'
import AppButton from '@/components/ui/AppButton.vue'

const saved = useSavedStore()
const tab = ref('artisan')
const resolvers = { artisan: artisanById, job: jobById, listing: listingById }
const items = computed(() =>
  saved.items.filter((k) => k.startsWith(tab.value + ':')).map((k) => resolvers[tab.value](k.split(':')[1])).filter(Boolean),
)
const count = (t) => saved.items.filter((k) => k.startsWith(t + ':')).length
</script>

<template>
  <div>
    <DashTitle title="Saved" subtitle="Artisans, jobs and listings you’ve bookmarked." />
    <div class="mb-5 flex w-fit gap-1 rounded-xl bg-white p-1 shadow-card">
      <button v-for="t in [['artisan', 'Artisans'], ['job', 'Jobs'], ['listing', 'Listings']]" :key="t[0]" class="rounded-lg px-4 py-1.5 text-sm font-medium" :class="tab === t[0] ? 'bg-brand-600 text-white' : 'text-ink-soft'" @click="tab = t[0]">{{ t[1] }} ({{ count(t[0]) }})</button>
    </div>

    <div v-if="!items.length" class="card flex flex-col items-center py-16 text-center">
      <span class="grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-500"><Heart class="size-7" /></span>
      <p class="mt-4 font-semibold">Nothing saved yet</p>
      <p class="mt-1 text-sm text-muted">Tap the heart on any card to keep it here.</p>
      <AppButton :to="{ artisan: '/artisans', job: '/jobs', listing: '/marketplace' }[tab]" class="mt-5" size="sm">Browse {{ { artisan: 'artisans', job: 'jobs', listing: 'marketplace' }[tab] }}</AppButton>
    </div>
    <div v-else-if="tab === 'artisan'" class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"><ArtisanCard v-for="a in items" :key="a.id" :artisan="a" /></div>
    <div v-else-if="tab === 'job'" class="grid gap-3"><JobCard v-for="j in items" :key="j.id" :job="j" /></div>
    <div v-else class="grid grid-cols-2 gap-4 lg:grid-cols-4"><ListingCard v-for="l in items" :key="l.id" :listing="l" /></div>
  </div>
</template>
