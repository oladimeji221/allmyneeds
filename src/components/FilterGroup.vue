<script setup>
import { ref } from 'vue'
import { ChevronDown } from 'lucide-vue-next'
const props = defineProps({ title: String, open: { type: Boolean, default: true } })
const isOpen = ref(props.open)
</script>

<template>
  <div class="border-b border-line py-4 last:border-0">
    <button class="flex w-full items-center justify-between text-sm font-semibold" :aria-expanded="isOpen" @click="isOpen = !isOpen">
      {{ title }} <ChevronDown class="size-4 text-muted transition" :class="isOpen && 'rotate-180'" />
    </button>
    <div v-show="isOpen" class="mt-3"><slot /></div>
  </div>
</template>
