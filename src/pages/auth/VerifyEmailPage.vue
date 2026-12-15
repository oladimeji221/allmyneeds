<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { MailOpen, Loader2, AlertCircle } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/components/ui/AppButton.vue'

const auth = useAuthStore()
const router = useRouter()
const digits = ref(Array(6).fill(''))
const inputs = ref([])
const status = ref('idle')
const error = ref('')
const cooldown = ref(30)
let timer

const code = computed(() => digits.value.join(''))

onMounted(() => {
  inputs.value[0]?.focus()
  timer = setInterval(() => cooldown.value > 0 && cooldown.value--, 1000)
})
onBeforeUnmount(() => clearInterval(timer))

function onInput(i, e) {
  const v = e.target.value.replace(/\D/g, '')
  digits.value[i] = v.slice(-1)
  e.target.value = digits.value[i]
  if (v && i < 5) inputs.value[i + 1].focus()
  if (code.value.length === 6) submit()
}
function onKey(i, e) {
  if (e.key === 'Backspace' && !digits.value[i] && i > 0) inputs.value[i - 1].focus()
}
async function onPaste(e) {
  const v = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
  if (!v) return
  e.preventDefault()
  digits.value = [...v.padEnd(6, '')].map((c) => c.trim())
  await nextTick()
  inputs.value[Math.min(v.length, 5)].focus()
  if (v.length === 6) submit()
}

async function submit() {
  if (code.value.length !== 6 || status.value === 'checking') return
  status.value = 'checking'
  error.value = ''
  // TODO(phase: API): POST /api/email/verify
  await new Promise((r) => setTimeout(r, 800))
  if (code.value === '000000') {
    status.value = 'idle'
    error.value = 'That code is incorrect or has expired.'
    return
  }
  if (auth.isAuthenticated) auth.update({ verified: true })
  router.push(auth.role === 'artisan' ? '/artisan' : '/dashboard')
}

function resend() {
  cooldown.value = 30
  // TODO(phase: API): POST /api/email/resend
}
</script>

<template>
  <div class="text-center">
    <span class="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600"><MailOpen class="size-8" /></span>
    <h1 class="mt-6 text-2xl font-bold tracking-tight">Verify your email</h1>
    <p class="mt-2 text-sm text-ink-soft">Enter the 6-digit code we sent to <b class="text-ink">{{ auth.user?.email ?? 'your email' }}</b>.</p>

    <form class="mt-8" @submit.prevent="submit">
      <div class="flex justify-center gap-2 sm:gap-3" @paste="onPaste">
        <input v-for="(d, i) in digits" :key="i" :ref="(el) => (inputs[i] = el)" :value="d" inputmode="numeric" autocomplete="one-time-code" maxlength="1" :aria-label="`Digit ${i + 1}`"
          class="size-12 rounded-xl border border-line text-center text-xl font-bold tabular transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none sm:size-14"
          :class="error && '!border-rose-400'" @input="onInput(i, $event)" @keydown="onKey(i, $event)" />
      </div>
      <p v-if="error" class="mt-4 inline-flex items-center gap-1.5 text-sm text-rose-600"><AlertCircle class="size-4" />{{ error }}</p>
      <AppButton type="submit" size="lg" block class="mt-8" :disabled="code.length !== 6 || status === 'checking'">
        <Loader2 v-if="status === 'checking'" class="size-4 animate-spin" /> Verify email
      </AppButton>
    </form>

    <p class="mt-6 text-sm text-ink-soft">
      Didn’t get it?
      <button v-if="!cooldown" class="font-semibold text-brand-600 hover:underline" @click="resend">Resend code</button>
      <span v-else class="text-muted tabular">Resend in {{ cooldown }}s</span>
    </p>
  </div>
</template>
