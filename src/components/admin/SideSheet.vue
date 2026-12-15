<script setup>
import { watch, onBeforeUnmount } from 'vue'
import { X } from 'lucide-vue-next'

// Right-hand detail panel (full screen on phones).
const open = defineModel({ type: Boolean })
defineProps({ title: String, subtitle: String })

const onKey = (e) => e.key === 'Escape' && (open.value = false)
watch(open, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
  v ? window.addEventListener('keydown', onKey) : window.removeEventListener('keydown', onKey)
})
onBeforeUnmount(() => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) })
</script>

<template>
  <Teleport to="body">
    <Transition enter-from-class="opacity-0" leave-to-class="opacity-0" enter-active-class="transition duration-200" leave-active-class="transition duration-150">
      <div v-if="open" class="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-[2px]" @click.self="open = false">
        <aside class="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-lift" role="dialog" aria-modal="true" :aria-label="title">
          <header class="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
            <div class="min-w-0">
              <p v-if="subtitle" class="text-xs text-muted">{{ subtitle }}</p>
              <h2 class="truncate font-semibold">{{ title }}</h2>
            </div>
            <button class="grid size-8 shrink-0 place-items-center rounded-lg hover:bg-canvas" aria-label="Close" @click="open = false"><X class="size-4" /></button>
          </header>
          <div class="flex-1 overflow-y-auto"><slot /></div>
          <footer v-if="$slots.footer" class="border-t border-line px-5 py-4"><slot name="footer" /></footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>
