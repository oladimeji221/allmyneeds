<script setup>
import { ChevronRight } from 'lucide-vue-next'
defineProps({
  title: { type: String, required: true },
  subtitle: String,
  crumbs: { type: Array, default: () => [] }, // [{ label, to }]
})
</script>

<template>
  <section class="relative overflow-hidden border-b border-line bg-white">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-50),transparent_60%)]" />
    <div class="container-x relative py-8 sm:py-10">
      <nav class="mb-3 flex items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
        <RouterLink to="/" class="hover:text-brand-600">Home</RouterLink>
        <template v-for="c in crumbs" :key="c.label">
          <ChevronRight class="size-3" />
          <RouterLink v-if="c.to" :to="c.to" class="hover:text-brand-600">{{ c.label }}</RouterLink>
          <span v-else class="text-ink-soft">{{ c.label }}</span>
        </template>
      </nav>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{{ title }}</h1>
          <p v-if="subtitle" class="mt-1.5 max-w-2xl text-sm text-ink-soft">{{ subtitle }}</p>
        </div>
        <slot name="actions" />
      </div>
    </div>
  </section>
</template>
