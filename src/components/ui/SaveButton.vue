<script setup>
import { Heart } from 'lucide-vue-next'
import { useSavedStore } from '@/stores/saved'

const props = defineProps({ type: String, id: String })
const saved = useSavedStore()
</script>

<template>
  <button
    type="button"
    :aria-pressed="saved.has(type, id)"
    :aria-label="saved.has(type, id) ? 'Remove from saved' : 'Save'"
    class="grid size-9 place-items-center rounded-full bg-white text-ink-soft shadow-sm transition hover:text-rose-500"
    @click.prevent.stop="saved.toggle(type, id)"
  >
    <Heart class="size-4" :class="saved.has(type, id) && 'fill-rose-500 text-rose-500'" />
  </button>
</template>
