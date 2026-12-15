<script setup>
import { ref } from 'vue'
import { MailCheck, Loader2, ArrowLeft } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'

const email = ref('')
const status = ref('idle')
async function submit() {
  status.value = 'sending'
  // TODO(phase: API): POST /api/forgot-password
  await new Promise((r) => setTimeout(r, 800))
  status.value = 'sent'
}
</script>

<template>
  <div>
    <RouterLink to="/login" class="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><ArrowLeft class="size-4" /> Back to sign in</RouterLink>
    <template v-if="status !== 'sent'">
      <h1 class="text-2xl font-bold tracking-tight">Forgot your password?</h1>
      <p class="mt-1.5 text-sm text-ink-soft">Enter the email on your account and we’ll send you a reset link.</p>
      <form class="mt-8 space-y-4" @submit.prevent="submit">
        <div><label for="fe" class="label">Email address</label><input id="fe" v-model="email" type="email" required autocomplete="email" class="input" /></div>
        <AppButton type="submit" size="lg" block :disabled="status === 'sending'"><Loader2 v-if="status === 'sending'" class="size-4 animate-spin" /> Send reset link</AppButton>
      </form>
    </template>
    <div v-else class="text-center">
      <span class="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600"><MailCheck class="size-8" /></span>
      <h1 class="mt-6 text-2xl font-bold tracking-tight">Check your inbox</h1>
      <p class="mt-2 text-sm text-ink-soft">If an account exists for <b class="text-ink">{{ email }}</b>, you’ll get a link to reset your password within a few minutes.</p>
      <AppButton to="/reset-password" variant="secondary" class="mt-8">I have a reset link</AppButton>
    </div>
  </div>
</template>
