<script setup>
// Pill tabs with optional counts. tabs: [{ key, label, count? }]
const model = defineModel({ type: String })
defineProps({ tabs: { type: Array, required: true } })
</script>

<template>
  <div class="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist">
    <button v-for="t in tabs" :key="t.key" type="button" role="tab" :aria-selected="model === t.key"
      class="flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition"
      :class="model === t.key ? 'bg-ink text-white' : 'text-ink-soft hover:bg-white'" @click="model = t.key">
      {{ t.label }}
      <span v-if="t.count != null" class="rounded-full px-1.5 text-[11px] tabular" :class="model === t.key ? 'bg-white/20' : 'bg-white text-muted ring-1 ring-line'">{{ t.count }}</span>
    </button>
  </div>
</template>
