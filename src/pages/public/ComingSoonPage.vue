<script setup>
import { Hammer } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
</script>

<template>
  <section class="container-x flex flex-col items-center py-24 text-center">
    <span class="grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Hammer class="size-8" /></span>
    <h1 class="mt-6 text-2xl font-bold">This page is being rebuilt</h1>
    <p class="mt-2 max-w-md text-ink-soft">This area is part of an upcoming phase of the redesign. Check back soon.</p>
    <AppButton to="/" class="mt-8">Back to home</AppButton>
  </section>
</template>
