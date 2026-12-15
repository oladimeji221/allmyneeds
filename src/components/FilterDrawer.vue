<script setup>
// Desktop: sticky sidebar. Mobile: slide-over opened by the parent.
import { X } from 'lucide-vue-next'
const open = defineModel('open', { type: Boolean })
defineProps({ resultCount: Number })
defineEmits(['reset'])
</script>

<template>
  <aside class="hidden lg:block">
    <div class="card sticky top-28 p-5">
      <div class="flex items-center justify-between pb-1">
        <h2 class="font-semibold">Filters</h2>
        <button class="text-xs font-semibold text-brand-600 hover:underline" @click="$emit('reset')">Reset</button>
      </div>
      <slot />
    </div>
  </aside>

  <Teleport to="body">
    <Transition enter-from-class="opacity-0" leave-to-class="opacity-0" enter-active-class="transition" leave-active-class="transition">
      <div v-if="open" class="fixed inset-0 z-50 bg-ink/40 lg:hidden" @click.self="open = false">
        <div class="absolute inset-y-0 left-0 flex w-80 max-w-[90%] flex-col bg-white">
          <div class="flex items-center justify-between border-b border-line p-4">
            <h2 class="font-semibold">Filters</h2>
            <button class="grid size-9 place-items-center rounded-lg hover:bg-canvas" aria-label="Close filters" @click="open = false"><X class="size-5" /></button>
          </div>
          <div class="flex-1 overflow-y-auto px-4"><slot /></div>
          <div class="flex gap-2 border-t border-line p-4">
            <button class="h-11 flex-1 rounded-xl border border-line text-sm font-semibold" @click="$emit('reset')">Reset</button>
            <button class="h-11 flex-1 rounded-xl bg-brand-600 text-sm font-semibold text-white" @click="open = false">Show {{ resultCount }} results</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
