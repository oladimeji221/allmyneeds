<script setup>
import { computed, reactive, ref } from 'vue'
import { Upload, FileText, X, CheckCircle2, Loader2, MapPin } from 'lucide-vue-next'
import { jobById, STATES } from '@/data/catalog'
import { naira } from '@/lib/format'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'
import NotFoundPage from './NotFoundPage.vue'

const props = defineProps({ id: String })
const job = computed(() => jobById(props.id))

const form = reactive({ firstName: '', lastName: '', email: '', phone: '', state: '', city: '', coverLetter: '' })
const resume = ref(null)
const errors = ref({})
const status = ref('idle') // idle | sending | sent
const MAX = 2 * 1024 * 1024

function pickFile(e) {
  const f = e.target.files?.[0] ?? e.dataTransfer?.files?.[0]
  if (!f) return
  if (!/\.(pdf|docx?)$/i.test(f.name)) return (errors.value.resume = 'Upload a PDF or Word document.')
  if (f.size > MAX) return (errors.value.resume = 'File must be 2 MB or smaller.')
  errors.value.resume = null
  resume.value = f
}

function validate() {
  const e = {}
  if (!form.firstName.trim()) e.firstName = 'Required'
  if (!form.lastName.trim()) e.lastName = 'Required'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email'
  if (!/^(\+?234|0)[789]\d{9}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid Nigerian number'
  if (!form.state) e.state = 'Select a state'
  if (!resume.value) e.resume = 'Attach your CV'
  errors.value = e
  return !Object.keys(e).length
}

async function submit() {
  if (!validate()) return
  status.value = 'sending'
  // TODO(phase: API): POST multipart form to /api/jobs/:id/applications
  await new Promise((r) => setTimeout(r, 900))
  status.value = 'sent'
}
</script>

<template>
  <NotFoundPage v-if="!job" />
  <div v-else>
    <PageHero title="Apply for this job" :crumbs="[{ label: 'Jobs', to: '/jobs' }, { label: job.title, to: { name: 'job', params: { id: job.id } } }, { label: 'Apply' }]" />

    <div class="container-x grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
      <div v-if="status === 'sent'" class="card flex flex-col items-center p-12 text-center">
        <span class="grid size-16 place-items-center rounded-full bg-mint-50 text-mint-500"><CheckCircle2 class="size-9" /></span>
        <h2 class="mt-5 text-xl font-bold">Application sent!</h2>
        <p class="mt-2 max-w-md text-ink-soft">{{ job.company }} will review your application. We’ll email {{ form.email }} as soon as there’s an update.</p>
        <div class="mt-6 flex gap-3"><AppButton to="/jobs">Browse more jobs</AppButton><AppButton to="/register" variant="secondary">Create an account</AppButton></div>
      </div>

      <form v-else class="card space-y-8 p-6 sm:p-8" novalidate @submit.prevent="submit">
        <fieldset>
          <legend class="font-semibold">Personal details</legend>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div v-for="f in [{ k: 'firstName', l: 'First name' }, { k: 'lastName', l: 'Last name' }, { k: 'email', l: 'Email', t: 'email' }, { k: 'phone', l: 'Phone number', t: 'tel', p: '0803 000 0000' }]" :key="f.k">
              <label :for="f.k" class="label">{{ f.l }}</label>
              <input :id="f.k" v-model="form[f.k]" :type="f.t ?? 'text'" :placeholder="f.p" class="input" :class="errors[f.k] && '!border-rose-400'" />
              <p v-if="errors[f.k]" class="mt-1 text-xs text-rose-600">{{ errors[f.k] }}</p>
            </div>
            <div>
              <label for="state" class="label">State</label>
              <select id="state" v-model="form.state" class="input" :class="errors.state && '!border-rose-400'">
                <option value="">Select state</option>
                <option v-for="s in STATES" :key="s">{{ s }}</option>
              </select>
              <p v-if="errors.state" class="mt-1 text-xs text-rose-600">{{ errors.state }}</p>
            </div>
            <div>
              <label for="city" class="label">City <span class="font-normal text-muted">(optional)</span></label>
              <input id="city" v-model="form.city" class="input" />
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend class="font-semibold">CV / Resume</legend>
          <label v-if="!resume" class="mt-4 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed p-8 text-center transition hover:border-brand-400 hover:bg-brand-50/50"
            :class="errors.resume ? 'border-rose-300' : 'border-line'" @dragover.prevent @drop.prevent="pickFile">
            <span class="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600"><Upload class="size-5" /></span>
            <span class="mt-3 text-sm font-semibold">Click to upload or drag and drop</span>
            <span class="mt-1 text-xs text-muted">PDF, DOC or DOCX, max 2 MB</span>
            <input type="file" accept=".pdf,.doc,.docx" class="sr-only" @change="pickFile" />
          </label>
          <div v-else class="mt-4 flex items-center gap-3 rounded-xl border border-line p-3">
            <span class="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand-600"><FileText class="size-5" /></span>
            <div class="min-w-0 flex-1"><p class="truncate text-sm font-medium">{{ resume.name }}</p><p class="text-xs text-muted">{{ (resume.size / 1024).toFixed(0) }} KB</p></div>
            <button type="button" class="grid size-8 place-items-center rounded-lg hover:bg-canvas" aria-label="Remove file" @click="resume = null"><X class="size-4" /></button>
          </div>
          <p v-if="errors.resume" class="mt-1 text-xs text-rose-600">{{ errors.resume }}</p>
        </fieldset>

        <fieldset>
          <legend class="font-semibold">Cover letter <span class="font-normal text-muted">(optional)</span></legend>
          <textarea v-model="form.coverLetter" rows="6" maxlength="2000" class="input mt-4" placeholder="Tell the employer why you’re a great fit…" />
          <p class="mt-1 text-right text-xs text-muted tabular">{{ form.coverLetter.length }} / 2000</p>
        </fieldset>

        <AppButton type="submit" size="lg" :disabled="status === 'sending'">
          <Loader2 v-if="status === 'sending'" class="size-4 animate-spin" />{{ status === 'sending' ? 'Submitting…' : 'Submit application' }}
        </AppButton>
      </form>

      <aside>
        <div class="card sticky top-28 p-5">
          <p class="text-xs font-semibold tracking-wide text-muted uppercase">You’re applying for</p>
          <p class="mt-2 font-semibold">{{ job.title }}</p>
          <p class="text-sm text-ink-soft">{{ job.company }}</p>
          <p class="mt-3 flex items-center gap-1.5 text-sm text-muted"><MapPin class="size-4" />{{ job.remote ? 'Remote' : `${job.city}, ${job.state}` }}</p>
          <p class="mt-3 text-sm font-bold tabular">{{ naira(job.salaryMin) }} – {{ naira(job.salaryMax) }}</p>
        </div>
      </aside>
    </div>
  </div>
</template>
