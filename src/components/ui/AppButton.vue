<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  to: [String, Object],
  href: String,
  variant: { type: String, default: 'primary' }, // primary | secondary | ghost | dark | success
  size: { type: String, default: 'md' },
  block: Boolean,
})

const tag = computed(() => (props.to ? RouterLink : props.href ? 'a' : 'button'))
const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/25',
  secondary: 'bg-white text-ink border border-line hover:border-brand-300 hover:text-brand-700',
  ghost: 'text-ink-soft hover:bg-brand-50 hover:text-brand-700',
  dark: 'bg-ink text-white hover:bg-ink/90',
  success: 'bg-mint-500 text-white hover:bg-mint-600',
}
const sizes = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-12 px-6 text-base' }
</script>

<template>
  <component
    :is="tag"
    :to="to"
    :href="href"
    :class="[variants[variant], sizes[size], block && 'w-full']"
    class="inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-50"
  >
    <slot />
  </component>
</template>
