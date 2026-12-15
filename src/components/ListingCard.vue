<script setup>
import { MapPin, Megaphone } from 'lucide-vue-next'
import { naira, timeAgo, cdn } from '@/lib/format'
import SaveButton from '@/components/ui/SaveButton.vue'

defineProps({ listing: { type: Object, required: true } })
</script>

<template>
  <RouterLink :to="{ name: 'listing', params: { id: listing.id } }" class="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
    <div class="relative aspect-[4/3] overflow-hidden bg-canvas">
      <img v-if="listing.image" :src="cdn(listing.image, 500)" :alt="listing.title" loading="lazy" class="size-full object-cover transition duration-500 group-hover:scale-105" />
      <div v-else class="grid size-full place-items-center bg-gradient-to-br from-amber-50 to-orange-100 text-amber-600">
        <Megaphone class="size-12" />
      </div>
      <div class="absolute inset-x-3 top-3 flex items-start justify-between">
        <span
          class="rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase shadow-sm"
          :class="listing.kind === 'offer' ? 'bg-white/95 text-brand-700' : 'bg-amber-400 text-amber-950'"
        >{{ listing.kind === 'offer' ? 'For sale' : 'Wanted' }}</span>
        <SaveButton type="listing" :id="listing.id" />
      </div>
    </div>
    <div class="flex flex-1 flex-col p-4">
      <h3 class="line-clamp-2 text-sm font-semibold group-hover:text-brand-700">{{ listing.title }}</h3>
      <p class="mt-2 text-lg font-bold tabular">
        <span v-if="listing.kind === 'want'" class="text-xs font-medium text-muted">Budget </span>{{ naira(listing.price) }}
      </p>
      <div class="mt-auto flex items-center justify-between pt-3 text-xs text-muted">
        <span class="inline-flex items-center gap-1"><MapPin class="size-3.5" />{{ listing.city }}, {{ listing.state.replace('FCT - ', '') }}</span>
        <span>{{ timeAgo(listing.posted) }}</span>
      </div>
    </div>
  </RouterLink>
</template>
