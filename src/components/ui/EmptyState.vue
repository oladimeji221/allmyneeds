<script setup>
import { SearchX } from 'lucide-vue-next'
defineProps({ title: String, text: String })
defineEmits(['reset'])
</script>

<template>
  <div class="card flex flex-col items-center px-6 py-14 text-center">
    <span class="mb-4 grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><SearchX class="size-7" /></span>
    <h3 class="font-semibold">{{ title }}</h3>
    <p class="mt-1 max-w-sm text-sm text-ink-soft">{{ text }}</p>
    <button class="mt-5 text-sm font-semibold text-brand-600 hover:underline" @click="$emit('reset')">Clear all filters</button>
  </div>
</template>
