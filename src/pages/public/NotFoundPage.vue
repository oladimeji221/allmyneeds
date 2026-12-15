<script setup>
import AppButton from '@/components/ui/AppButton.vue'
</script>

<template>
  <section class="container-x flex flex-col items-center py-24 text-center">
    <p class="text-7xl font-extrabold text-brand-100">404</p>
    <h1 class="mt-4 text-2xl font-bold">We couldn’t find that page</h1>
    <p class="mt-2 max-w-md text-ink-soft">It may have been removed, or the link might be wrong.</p>
    <div class="mt-8 flex gap-3">
      <AppButton to="/">Go home</AppButton>
      <AppButton to="/artisans" variant="secondary">Find an artisan</AppButton>
    </div>
  </section>
</template>
