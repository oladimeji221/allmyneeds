<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Loader2, AlertCircle } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/components/ui/AppButton.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'
import GoogleButton from '@/components/ui/GoogleButton.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive({ email: '', password: '', remember: true, role: 'user' })
const error = ref('')
const loading = ref(false)

const roles = [
  { key: 'user', label: 'Client' },
  { key: 'artisan', label: 'Artisan' },
  { key: 'admin', label: 'Admin' },
]

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(form)
    router.replace(route.query.redirect || { user: '/dashboard', artisan: '/artisan', admin: '/admin' }[form.role])
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold tracking-tight">Welcome back</h1>
    <p class="mt-1.5 text-sm text-ink-soft">Sign in to manage bookings, jobs and payments.</p>

    <GoogleButton class="mt-8" />
    <div class="my-6 flex items-center gap-3 text-xs text-muted"><span class="h-px flex-1 bg-line" />or with email<span class="h-px flex-1 bg-line" /></div>

    <p v-if="error" class="mb-4 flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert"><AlertCircle class="size-4 shrink-0" />{{ error }}</p>

    <form class="space-y-4" @submit.prevent="submit">
      <div>
        <label for="email" class="label">Email address</label>
        <input id="email" v-model="form.email" type="email" required autocomplete="email" class="input" placeholder="you@example.com" />
      </div>
      <div>
        <div class="flex items-center justify-between">
          <label for="password" class="label">Password</label>
          <RouterLink to="/forgot-password" class="mb-1.5 text-xs font-semibold text-brand-600 hover:underline">Forgot password?</RouterLink>
        </div>
        <PasswordInput id="password" v-model="form.password" />
      </div>
      <label class="flex items-center gap-2 text-sm text-ink-soft"><input v-model="form.remember" type="checkbox" class="size-4 rounded accent-brand-600" /> Keep me signed in</label>

      <!-- Demo only: choose which dashboard to preview. Remove once the API decides the role. -->
      <div class="rounded-xl border border-dashed border-brand-300 bg-brand-50/60 p-3">
        <p class="text-xs font-medium text-brand-800">Demo mode: sign in as</p>
        <div class="mt-2 grid grid-cols-3 gap-1.5">
          <button v-for="r in roles" :key="r.key" type="button" class="rounded-lg py-1.5 text-xs font-semibold transition" :class="form.role === r.key ? 'bg-brand-600 text-white' : 'bg-white text-ink-soft'" @click="form.role = r.key">{{ r.label }}</button>
        </div>
      </div>

      <AppButton type="submit" size="lg" block :disabled="loading">
        <Loader2 v-if="loading" class="size-4 animate-spin" />{{ loading ? 'Signing in…' : 'Sign in' }}
      </AppButton>
    </form>

    <p class="mt-8 text-center text-sm text-ink-soft">New to AllMyNeeds? <RouterLink to="/register" class="font-semibold text-brand-600 hover:underline">Create an account</RouterLink></p>
  </div>
</template>
