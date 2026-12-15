<script setup>
import { computed } from 'vue'
import { MapPin, Clock, Briefcase } from 'lucide-vue-next'
import { categoryBySlug } from '@/data/catalog'
import { naira, cdn } from '@/lib/format'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import StarRating from '@/components/ui/StarRating.vue'
import SaveButton from '@/components/ui/SaveButton.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'

const props = defineProps({ artisan: { type: Object, required: true } })
const category = computed(() => categoryBySlug(props.artisan.category))
</script>

<template>
  <RouterLink :to="{ name: 'artisan', params: { id: artisan.id } }" class="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
    <div class="relative h-32 overflow-hidden bg-gradient-to-br from-brand-50 to-brand-100">
      <img v-if="artisan.cover" :src="cdn(artisan.cover, 500)" :alt="artisan.title" loading="lazy" class="size-full object-cover transition duration-500 group-hover:scale-105" />
      <CategoryIcon v-else :name="category.icon" class="absolute -right-3 -bottom-4 size-28 text-brand-200" />
      <div class="absolute inset-x-3 top-3 flex items-start justify-between">
        <span v-if="artisan.available" class="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-mint-600 shadow-sm">
          <span class="size-1.5 animate-pulse rounded-full bg-mint-500" /> Available
        </span>
        <span v-else class="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-muted shadow-sm">Booked</span>
        <SaveButton type="artisan" :id="artisan.id" />
      </div>
    </div>

    <div class="flex flex-1 flex-col p-4 pt-0">
      <div class="-mt-6 flex items-end justify-between">
        <UserAvatar :name="artisan.name" size="lg" :verified="artisan.verified" />
        <span v-if="artisan.topRated" class="mb-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Top rated</span>
      </div>
      <h3 class="mt-2.5 font-semibold leading-tight group-hover:text-brand-700">{{ artisan.name }}</h3>
      <p class="text-sm text-ink-soft">{{ artisan.title }}</p>
      <p class="mt-2 line-clamp-2 text-sm text-muted">{{ artisan.tagline }}</p>

      <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <StarRating :rating="artisan.rating" :reviews="artisan.reviews" />
        <span class="inline-flex items-center gap-1"><MapPin class="size-3.5" />{{ artisan.city }}, {{ artisan.state.replace('FCT - ', '') }}</span>
      </div>

      <div class="mt-auto flex items-center justify-between border-t border-line pt-3 mt-4">
        <div class="flex gap-3 text-xs text-muted">
          <span class="inline-flex items-center gap-1"><Briefcase class="size-3.5" />{{ artisan.jobsDone }} jobs</span>
          <span class="inline-flex items-center gap-1"><Clock class="size-3.5" />{{ artisan.responseTime }}</span>
        </div>
        <p class="text-right text-xs text-muted">From <span class="block text-sm font-bold text-ink tabular">{{ naira(artisan.startingAt) }}</span></p>
      </div>
    </div>
  </RouterLink>
</template>
