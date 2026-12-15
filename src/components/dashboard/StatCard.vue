<script setup>
defineProps({ label: String, value: [String, Number], hint: String, icon: [Object, Function], tone: { type: String, default: 'brand' } })
const tones = {
  brand: 'bg-brand-50 text-brand-600',
  mint: 'bg-mint-50 text-mint-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
}
</script>

<template>
  <div class="card p-4 sm:p-5">
    <div class="flex items-start justify-between">
      <p class="text-sm text-ink-soft">{{ label }}</p>
      <span v-if="icon" class="grid size-8 shrink-0 place-items-center rounded-xl sm:size-9" :class="tones[tone]"><component :is="icon" class="size-[18px]" /></span>
    </div>
    <p class="mt-2 truncate text-lg font-bold tracking-tight tabular sm:text-2xl">{{ value }}</p>
    <p v-if="hint" class="mt-1 line-clamp-2 text-xs text-muted"><slot name="hint">{{ hint }}</slot></p>
  </div>
</template>
