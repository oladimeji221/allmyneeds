<script setup>
import { computed } from 'vue'
import { BadgeCheck } from 'lucide-vue-next'
import { initials } from '@/lib/format'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: String, default: 'md' }, // sm | md | lg | xl
  verified: Boolean,
})

// Stable colour per person so the same name always gets the same tint.
const tints = ['bg-brand-100 text-brand-700', 'bg-mint-50 text-mint-600', 'bg-amber-100 text-amber-700', 'bg-violet-100 text-violet-700', 'bg-rose-100 text-rose-700', 'bg-sky-100 text-sky-700']
const tint = computed(() => tints[[...props.name].reduce((a, c) => a + c.charCodeAt(0), 0) % tints.length])
const sizes = { sm: 'size-8 text-xs', md: 'size-11 text-sm', lg: 'size-16 text-lg', xl: 'size-24 text-2xl' }
const badge = { sm: 'size-3.5', md: 'size-4', lg: 'size-5', xl: 'size-7' }
</script>

<template>
  <span class="relative inline-flex shrink-0">
    <span :class="[sizes[size], tint]" class="inline-flex items-center justify-center rounded-full font-bold ring-2 ring-white">
      {{ initials(name) }}
    </span>
    <BadgeCheck v-if="verified" :class="badge[size]" class="absolute -right-0.5 -bottom-0.5 rounded-full bg-white fill-brand-500 text-white" />
  </span>
</template>
