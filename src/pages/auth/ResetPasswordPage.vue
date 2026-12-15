<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Loader2, CheckCircle2 } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'

const router = useRouter()
const password = ref('')
const confirm = ref('')
const status = ref('idle')
const mismatch = computed(() => confirm.value && confirm.value !== password.value)
const valid = computed(() => password.value.length >= 8 && password.value === confirm.value)

async function submit() {
  if (!valid.value) return
  status.value = 'saving'
  // TODO(phase: API): POST /api/reset-password with token from the email link
  await new Promise((r) => setTimeout(r, 800))
  status.value = 'done'
  setTimeout(() => router.push('/login'), 1800)
}
</script>

<template>
  <div v-if="status === 'done'" class="text-center">
    <CheckCircle2 class="mx-auto size-14 text-mint-500" />
    <h1 class="mt-5 text-2xl font-bold tracking-tight">Password updated</h1>
    <p class="mt-2 text-sm text-ink-soft">Taking you to sign in…</p>
  </div>
  <div v-else>
    <h1 class="text-2xl font-bold tracking-tight">Set a new password</h1>
    <p class="mt-1.5 text-sm text-ink-soft">Choose a strong password you haven’t used before.</p>
    <form class="mt-8 space-y-4" @submit.prevent="submit">
      <div><label for="np" class="label">New password</label><PasswordInput id="np" v-model="password" meter autocomplete="new-password" /></div>
      <div>
        <label for="cp" class="label">Confirm password</label>
        <PasswordInput id="cp" v-model="confirm" autocomplete="new-password" :invalid="!!mismatch" />
        <p v-if="mismatch" class="mt-1 text-xs text-rose-600">Passwords don’t match</p>
      </div>
      <AppButton type="submit" size="lg" block :disabled="!valid || status === 'saving'"><Loader2 v-if="status === 'saving'" class="size-4 animate-spin" /> Update password</AppButton>
    </form>
    <p class="mt-8 text-center text-sm text-ink-soft">Remembered it? <RouterLink to="/login" class="font-semibold text-brand-600 hover:underline">Sign in</RouterLink></p>
  </div>
</template>
