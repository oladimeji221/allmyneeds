<script setup>
import { Star } from 'lucide-vue-next'
defineProps({
  rating: { type: Number, required: true },
  reviews: { type: Number, default: null },
  size: { type: String, default: 'sm' },
})
</script>

<template>
  <span class="inline-flex items-center gap-1" :class="size === 'lg' ? 'text-base' : 'text-xs'">
    <Star :class="size === 'lg' ? 'size-5' : 'size-3.5'" class="fill-sun-400 text-sun-400" />
    <span class="font-semibold text-ink tabular">{{ rating.toFixed(1) }}</span>
    <span v-if="reviews !== null" class="text-muted tabular">({{ reviews }})</span>
  </span>
</template>
