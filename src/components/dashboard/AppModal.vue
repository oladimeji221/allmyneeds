<script setup>
import { watch, onBeforeUnmount } from 'vue'
import { X } from 'lucide-vue-next'

const open = defineModel({ type: Boolean })
defineProps({ title: String, size: { type: String, default: 'md' } })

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
      <div v-if="open" class="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4" @click.self="open = false">
        <div class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-lift sm:rounded-2xl" :class="{ sm: 'sm:max-w-sm', md: 'sm:max-w-md', lg: 'sm:max-w-xl' }[size]" role="dialog" aria-modal="true">
          <div v-if="title" class="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4">
            <h2 class="font-semibold">{{ title }}</h2>
            <button class="grid size-8 place-items-center rounded-lg hover:bg-canvas" aria-label="Close" @click="open = false"><X class="size-4" /></button>
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
