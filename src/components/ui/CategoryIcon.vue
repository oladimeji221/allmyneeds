<script setup>
import { computed } from 'vue'
import {
  Hammer, Droplets, Zap, Scissors, ChefHat, Sparkles, Car, HardHat, Flower2,
  Truck, Laptop, PartyPopper, Paintbrush, GraduationCap, Sprout, ShieldCheck, Tag,
} from 'lucide-vue-next'

// Only the icons referenced by CATEGORIES in data/catalog.js, so the rest of lucide is tree-shaken.
const map = { Hammer, Droplets, Zap, Scissors, ChefHat, Sparkles, Car, HardHat, Flower2, Truck, Laptop, PartyPopper, Paintbrush, GraduationCap, Sprout, ShieldCheck }
const props = defineProps({ name: { type: String, required: true } })
const icon = computed(() => map[props.name] ?? Tag)
</script>

<template>
  <component :is="icon" />
</template>
