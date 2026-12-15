<script setup>
const model = defineModel({ type: Boolean })
defineProps({ label: String })
</script>

<template>
  <label class="flex cursor-pointer items-center justify-between gap-3 text-sm text-ink-soft">
    {{ label }}
    <button type="button" role="switch" :aria-checked="model" class="relative h-6 w-10 shrink-0 rounded-full transition" :class="model ? 'bg-brand-600' : 'bg-line'" @click="model = !model">
      <span class="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition" :class="model && 'translate-x-4'" />
    </button>
  </label>
</template>
