<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { UserRound, Hammer, ArrowLeft, Check, Loader2, Upload, FileText, X, Camera } from 'lucide-vue-next'
import { CATEGORIES, STATES } from '@/data/catalog'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/components/ui/AppButton.vue'
import PasswordInput from '@/components/ui/PasswordInput.vue'
import GoogleButton from '@/components/ui/GoogleButton.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'

const auth = useAuthStore()
const router = useRouter()

const role = ref(null) // 'user' | 'artisan'
const step = ref(1)
const loading = ref(false)
const errors = ref({})

const form = reactive({
  firstName: '', lastName: '', email: '', phone: '', password: '', terms: false,
  state: '', categories: [], experience: '', idType: 'NIN', idFile: null, photo: null, photoUrl: '',
})

const steps = computed(() => (role.value === 'artisan' ? ['Account', 'Your trade', 'Verification'] : ['Account']))

function validateAccount() {
  const e = {}
  if (!form.firstName.trim()) e.firstName = 'Required'
  if (!form.lastName.trim()) e.lastName = 'Required'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email'
  if (!/^(\+?234|0)[789]\d{9}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid Nigerian number'
  if (form.password.length < 8) e.password = 'Use at least 8 characters'
  if (!form.terms) e.terms = 'Please accept the terms'
  return e
}
function validateTrade() {
  const e = {}
  if (!form.state) e.state = 'Select your state'
  if (!form.categories.length) e.categories = 'Pick at least one trade'
  if (!form.experience) e.experience = 'Select your experience'
  return e
}
function validateVerification() {
  const e = {}
  if (!form.idFile) e.idFile = 'Upload a valid ID'
  return e
}

function toggleCategory(slug) {
  const i = form.categories.indexOf(slug)
  if (i > -1) form.categories.splice(i, 1)
  else if (form.categories.length < 3) form.categories.push(slug)
}

function pickId(e) {
  const f = e.target.files?.[0]
  if (!f) return
  if (f.size > 5 * 1024 * 1024) return (errors.value = { idFile: 'Max file size is 5 MB' })
  form.idFile = f
  errors.value = {}
}
function pickPhoto(e) {
  const f = e.target.files?.[0]
  if (!f) return
  if (form.photoUrl) URL.revokeObjectURL(form.photoUrl)
  form.photo = f
  form.photoUrl = URL.createObjectURL(f)
}

async function next() {
  const v = [validateAccount, validateTrade, validateVerification][step.value - 1]()
  errors.value = v
  if (Object.keys(v).length) return
  if (step.value < steps.value.length) return step.value++
  loading.value = true
  await auth.register({ ...form, role: role.value })
  loading.value = false
  router.push('/verify-email')
}

function back() {
  if (step.value > 1) step.value--
  else role.value = null
}
</script>

<template>
  <!-- Step 0: choose account type -->
  <div v-if="!role">
    <h1 class="text-2xl font-bold tracking-tight">Create your account</h1>
    <p class="mt-1.5 text-sm text-ink-soft">How do you want to use AllMyNeeds?</p>
    <div class="mt-8 grid gap-3">
      <button v-for="r in [
        { key: 'user', icon: UserRound, title: 'I want to hire & pay bills', text: 'Book artisans, post jobs, buy and sell, top up airtime, data, power and TV.' },
        { key: 'artisan', icon: Hammer, title: 'I’m an artisan or professional', text: 'Get discovered, win jobs and get paid securely through escrow.' },
      ]" :key="r.key" class="group flex items-start gap-4 rounded-2xl border border-line p-5 text-left transition hover:border-brand-400 hover:bg-brand-50/50" @click="role = r.key">
        <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white"><component :is="r.icon" class="size-5" /></span>
        <span><span class="block font-semibold">{{ r.title }}</span><span class="mt-1 block text-sm text-ink-soft">{{ r.text }}</span></span>
      </button>
    </div>
    <p class="mt-8 text-center text-sm text-ink-soft">Already have an account? <RouterLink to="/login" class="font-semibold text-brand-600 hover:underline">Sign in</RouterLink></p>
  </div>

  <div v-else>
    <button class="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink" @click="back"><ArrowLeft class="size-4" /> Back</button>

    <!-- Stepper -->
    <ol v-if="steps.length > 1" class="mb-8 flex items-center gap-2">
      <li v-for="(s, i) in steps" :key="s" class="flex flex-1 items-center gap-2">
        <span class="grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition" :class="i + 1 < step ? 'bg-mint-500 text-white' : i + 1 === step ? 'bg-brand-600 text-white' : 'bg-canvas text-muted'">
          <Check v-if="i + 1 < step" class="size-4" /><template v-else>{{ i + 1 }}</template>
        </span>
        <span class="hidden text-xs font-semibold sm:block" :class="i + 1 === step ? 'text-ink' : 'text-muted'">{{ s }}</span>
        <span v-if="i < steps.length - 1" class="h-px flex-1 bg-line" />
      </li>
    </ol>

    <h1 class="text-2xl font-bold tracking-tight">
      {{ step === 1 ? (role === 'artisan' ? 'Set up your artisan account' : 'Create your account') : step === 2 ? 'Tell clients what you do' : 'Verify your identity' }}
    </h1>
    <p class="mt-1.5 text-sm text-ink-soft">
      {{ step === 1 ? 'It’s free and takes less than a minute.' : step === 2 ? 'Choose up to three trades. You can change these later.' : 'Verified artisans get the badge and rank higher in search.' }}
    </p>

    <form class="mt-8 space-y-4" novalidate @submit.prevent="next">
      <!-- Step 1 -->
      <template v-if="step === 1">
        <GoogleButton>Sign up with Google</GoogleButton>
        <div class="flex items-center gap-3 text-xs text-muted"><span class="h-px flex-1 bg-line" />or<span class="h-px flex-1 bg-line" /></div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="fn" class="label">First name</label>
            <input id="fn" v-model="form.firstName" autocomplete="given-name" class="input" :class="errors.firstName && '!border-rose-400'" />
            <p v-if="errors.firstName" class="mt-1 text-xs text-rose-600">{{ errors.firstName }}</p>
          </div>
          <div>
            <label for="ln" class="label">Last name</label>
            <input id="ln" v-model="form.lastName" autocomplete="family-name" class="input" :class="errors.lastName && '!border-rose-400'" />
            <p v-if="errors.lastName" class="mt-1 text-xs text-rose-600">{{ errors.lastName }}</p>
          </div>
        </div>
        <div>
          <label for="em" class="label">Email address</label>
          <input id="em" v-model="form.email" type="email" autocomplete="email" class="input" :class="errors.email && '!border-rose-400'" />
          <p v-if="errors.email" class="mt-1 text-xs text-rose-600">{{ errors.email }}</p>
        </div>
        <div>
          <label for="ph" class="label">Phone number</label>
          <div class="flex">
            <span class="inline-flex items-center rounded-l-xl border border-r-0 border-line bg-canvas px-3 text-sm text-ink-soft">🇳🇬 +234</span>
            <input id="ph" v-model="form.phone" type="tel" autocomplete="tel" placeholder="803 000 0000" class="input rounded-l-none" :class="errors.phone && '!border-rose-400'" />
          </div>
          <p v-if="errors.phone" class="mt-1 text-xs text-rose-600">{{ errors.phone }}</p>
        </div>
        <div>
          <label for="pw" class="label">Password</label>
          <PasswordInput id="pw" v-model="form.password" meter autocomplete="new-password" :invalid="!!errors.password" />
          <p v-if="errors.password" class="mt-1 text-xs text-rose-600">{{ errors.password }}</p>
        </div>
        <label class="flex items-start gap-2.5 text-sm text-ink-soft">
          <input v-model="form.terms" type="checkbox" class="mt-0.5 size-4 rounded accent-brand-600" />
          <span>I agree to the <RouterLink to="/contact" class="font-medium text-brand-600 hover:underline">Terms</RouterLink> and <RouterLink to="/contact" class="font-medium text-brand-600 hover:underline">Privacy Policy</RouterLink>.</span>
        </label>
        <p v-if="errors.terms" class="-mt-2 text-xs text-rose-600">{{ errors.terms }}</p>
      </template>

      <!-- Step 2 (artisan) -->
      <template v-else-if="step === 2">
        <div>
          <span class="label">Your trades <span class="font-normal text-muted">({{ form.categories.length }}/3)</span></span>
          <div class="grid grid-cols-2 gap-2">
            <button v-for="c in CATEGORIES" :key="c.slug" type="button" class="flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition"
              :class="form.categories.includes(c.slug) ? 'border-brand-500 bg-brand-50 font-semibold text-brand-700' : 'border-line hover:border-brand-300'"
              :disabled="!form.categories.includes(c.slug) && form.categories.length >= 3" @click="toggleCategory(c.slug)">
              <CategoryIcon :name="c.icon" class="size-4 shrink-0" /><span class="truncate">{{ c.name }}</span>
            </button>
          </div>
          <p v-if="errors.categories" class="mt-1 text-xs text-rose-600">{{ errors.categories }}</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="st" class="label">State</label>
            <select id="st" v-model="form.state" class="input" :class="errors.state && '!border-rose-400'"><option value="">Select…</option><option v-for="s in STATES" :key="s">{{ s }}</option></select>
            <p v-if="errors.state" class="mt-1 text-xs text-rose-600">{{ errors.state }}</p>
          </div>
          <div>
            <label for="ex" class="label">Experience</label>
            <select id="ex" v-model="form.experience" class="input" :class="errors.experience && '!border-rose-400'">
              <option value="">Select…</option><option>Less than 1 year</option><option>1–3 years</option><option>3–5 years</option><option>5–10 years</option><option>10+ years</option>
            </select>
            <p v-if="errors.experience" class="mt-1 text-xs text-rose-600">{{ errors.experience }}</p>
          </div>
        </div>
      </template>

      <!-- Step 3 (artisan) -->
      <template v-else>
        <div class="flex items-center gap-4">
          <label class="relative grid size-20 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-line bg-canvas text-muted hover:border-brand-400">
            <img v-if="form.photoUrl" :src="form.photoUrl" alt="Profile preview" class="size-full object-cover" />
            <Camera v-else class="size-6" />
            <input type="file" accept="image/png,image/jpeg" class="sr-only" @change="pickPhoto" />
          </label>
          <div class="text-sm"><p class="font-semibold">Profile photo</p><p class="text-muted">A clear photo of your face. JPG or PNG, max 2 MB.</p></div>
        </div>
        <div>
          <span class="label">ID type</span>
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button v-for="t in ['NIN', 'Driver’s licence', 'Passport', 'Voter’s card']" :key="t" type="button" class="rounded-lg border px-2 py-2 text-xs font-semibold" :class="form.idType === t ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line text-ink-soft'" @click="form.idType = t">{{ t }}</button>
          </div>
        </div>
        <label v-if="!form.idFile" class="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed p-6 text-center hover:border-brand-400" :class="errors.idFile ? 'border-rose-300' : 'border-line'">
          <Upload class="size-6 text-brand-600" />
          <span class="mt-2 text-sm font-semibold">Upload your {{ form.idType }}</span>
          <span class="text-xs text-muted">PDF, JPG or PNG, max 5 MB</span>
          <input type="file" accept=".pdf,image/png,image/jpeg" class="sr-only" @change="pickId" />
        </label>
        <div v-else class="flex items-center gap-3 rounded-xl border border-line p-3">
          <FileText class="size-5 text-brand-600" /><span class="flex-1 truncate text-sm">{{ form.idFile.name }}</span>
          <button type="button" class="grid size-8 place-items-center rounded-lg hover:bg-canvas" aria-label="Remove" @click="form.idFile = null"><X class="size-4" /></button>
        </div>
        <p v-if="errors.idFile" class="-mt-2 text-xs text-rose-600">{{ errors.idFile }}</p>
        <p class="text-xs text-muted">Your ID is only used for verification and is never shown publicly.</p>
      </template>

      <AppButton type="submit" size="lg" block :disabled="loading">
        <Loader2 v-if="loading" class="size-4 animate-spin" />
        {{ step < steps.length ? 'Continue' : loading ? 'Creating account…' : 'Create account' }}
      </AppButton>
    </form>
  </div>
</template>
