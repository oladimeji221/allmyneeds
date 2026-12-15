<script setup>
import { ref, computed } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'

const model = defineModel({ type: String, default: '' })
const props = defineProps({ id: String, meter: Boolean, autocomplete: { type: String, default: 'current-password' }, invalid: Boolean })
const show = ref(false)

// 0–4: length ≥ 8, mixed case, number, symbol
const score = computed(() => {
  const v = model.value
  if (!v) return 0
  return [v.length >= 8, /[a-z]/.test(v) && /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length
})
const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
const colors = ['bg-line', 'bg-rose-500', 'bg-amber-500', 'bg-brand-500', 'bg-mint-500']
</script>

<template>
  <div>
    <div class="relative">
      <input :id="id" v-model="model" :type="show ? 'text' : 'password'" :autocomplete="autocomplete" class="input pr-11" :class="invalid && '!border-rose-400'" />
      <button type="button" class="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink" :aria-label="show ? 'Hide password' : 'Show password'" @click="show = !show">
        <component :is="show ? EyeOff : Eye" class="size-4" />
      </button>
    </div>
    <div v-if="meter && model" class="mt-2">
      <div class="flex gap-1">
        <span v-for="i in 4" :key="i" class="h-1 flex-1 rounded-full transition" :class="i <= score ? colors[score] : 'bg-line'" />
      </div>
      <p class="mt-1 text-xs text-muted">{{ labels[score] }} · use 8+ characters with upper &amp; lower case, a number and a symbol.</p>
    </div>
  </div>
</template>
