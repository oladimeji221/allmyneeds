<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Check, ArrowLeft, ArrowRight, ImagePlus, X, Loader2, Lightbulb, Zap } from 'lucide-vue-next'
import { CATEGORIES, STATES } from '@/data/catalog'
import { naira } from '@/lib/format'
import { useAuthStore } from '@/stores/auth'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'

const router = useRouter()
const auth = useAuthStore()
const steps = ['Category', 'Details', 'Budget & location', 'Photos', 'Review']
const step = ref(0)
const posting = ref(false)

const job = reactive({
  category: '', title: '', description: '', scope: 'medium', when: 'flexible', urgent: false,
  budgetMin: '', budgetMax: '', state: auth.user?.state ?? '', city: auth.user?.city ?? '', address: '', photos: [],
})

const scopes = [
  { k: 'small', l: 'Small', d: 'A few hours, e.g. fix a tap' },
  { k: 'medium', l: 'Medium', d: '1–3 days, e.g. paint a room' },
  { k: 'large', l: 'Large', d: 'A week or more, e.g. full kitchen' },
]
const timings = [['asap', 'As soon as possible'], ['week', 'Within a week'], ['month', 'Within a month'], ['flexible', 'I’m flexible']]
const category = computed(() => CATEGORIES.find((c) => c.slug === job.category))

const canNext = computed(() => [
  !!job.category,
  job.title.trim().length >= 8 && job.description.trim().length >= 30,
  Number(job.budgetMin) > 0 && Number(job.budgetMax) >= Number(job.budgetMin) && !!job.state,
  true,
  true,
][step.value])

function addPhotos(e) {
  for (const f of [...e.target.files].slice(0, 10 - job.photos.length)) job.photos.push({ name: f.name, url: URL.createObjectURL(f) })
}
function removePhoto(i) {
  URL.revokeObjectURL(job.photos[i].url)
  job.photos.splice(i, 1)
}

async function next() {
  if (!canNext.value) return
  if (step.value < steps.length - 1) return step.value++
  posting.value = true
  // TODO(phase: API): POST /api/jobs (multipart, with photos)
  await new Promise((r) => setTimeout(r, 1000))
  router.push('/dashboard/jobs?posted=1')
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <h1 class="text-2xl font-bold tracking-tight">Post a job</h1>
    <p class="mt-1 text-sm text-ink-soft">Describe what you need. Verified artisans near you will send quotes, usually within hours.</p>

    <!-- Progress -->
    <div class="mt-6 mb-8">
      <div class="flex justify-between text-xs font-medium text-muted">
        <span>Step {{ step + 1 }} of {{ steps.length }}</span><span class="text-ink">{{ steps[step] }}</span>
      </div>
      <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div class="h-full rounded-full bg-brand-600 transition-all duration-500" :style="{ width: ((step + 1) / steps.length) * 100 + '%' }" /></div>
    </div>

    <form class="card p-6 sm:p-8" @submit.prevent="next">
      <!-- 1. Category -->
      <div v-if="step === 0">
        <h2 class="text-lg font-semibold">What kind of help do you need?</h2>
        <div class="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button v-for="c in CATEGORIES" :key="c.slug" type="button" class="flex flex-col items-center gap-2 rounded-xl border p-4 text-center text-xs font-semibold transition"
            :class="job.category === c.slug ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-100' : 'border-line hover:border-brand-300'" @click="job.category = c.slug">
            <CategoryIcon :name="c.icon" class="size-6" />{{ c.name }}
          </button>
        </div>
      </div>

      <!-- 2. Details -->
      <div v-else-if="step === 1" class="space-y-5">
        <div>
          <label class="label" for="pj-title">Job headline</label>
          <input id="pj-title" v-model="job.title" maxlength="80" class="input" :placeholder="`e.g. ${category?.name ?? 'Carpenter'} needed for kitchen cabinets`" />
          <p class="mt-1 flex justify-between text-xs text-muted"><span>Descriptive titles get more responses.</span><span class="tabular">{{ job.title.length }}/80</span></p>
        </div>
        <div>
          <label class="label" for="pj-desc">Description</label>
          <textarea id="pj-desc" v-model="job.description" rows="6" maxlength="2000" class="input" placeholder="What needs doing, sizes or quantities, materials, access, anything the artisan should know…" />
          <p class="mt-1 text-xs text-muted">At least 30 characters · {{ job.description.length }} written</p>
        </div>
        <div>
          <span class="label">Size of the job</span>
          <div class="grid gap-2 sm:grid-cols-3">
            <button v-for="s in scopes" :key="s.k" type="button" class="rounded-xl border p-3 text-left" :class="job.scope === s.k ? 'border-brand-500 bg-brand-50' : 'border-line'" @click="job.scope = s.k">
              <span class="block text-sm font-semibold">{{ s.l }}</span><span class="block text-xs text-muted">{{ s.d }}</span>
            </button>
          </div>
        </div>
        <div>
          <span class="label">When do you need it?</span>
          <div class="flex flex-wrap gap-2">
            <button v-for="[k, l] in timings" :key="k" type="button" class="chip" :class="job.when === k && 'chip-active'" @click="job.when = k">{{ l }}</button>
          </div>
        </div>
        <div class="rounded-xl border border-line p-4">
          <ToggleSwitch v-model="job.urgent" label="Mark as urgent" />
          <p class="mt-1 flex items-center gap-1.5 text-xs text-muted"><Zap class="size-3.5 text-amber-500" /> Urgent jobs are highlighted and sent to available artisans first.</p>
        </div>
      </div>

      <!-- 3. Budget & location -->
      <div v-else-if="step === 2" class="space-y-5">
        <div>
          <span class="label">Budget range</span>
          <div class="grid grid-cols-2 gap-3">
            <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted">₦</span><input v-model.number="job.budgetMin" type="number" min="0" placeholder="Minimum" class="input pl-8 tabular" /></div>
            <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted">₦</span><input v-model.number="job.budgetMax" type="number" min="0" placeholder="Maximum" class="input pl-8 tabular" /></div>
          </div>
          <p v-if="job.budgetMax && job.budgetMax < job.budgetMin" class="mt-1 text-xs text-rose-600">Maximum must be at least the minimum.</p>
          <p class="mt-2 flex items-start gap-1.5 text-xs text-muted"><Lightbulb class="mt-0.5 size-3.5 shrink-0 text-amber-500" /> Not sure? Similar {{ category?.name.toLowerCase() }} jobs usually cost between {{ naira(30000) }} and {{ naira(250000) }}.</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div><label class="label" for="pj-state">State</label><select id="pj-state" v-model="job.state" class="input"><option value="">Select…</option><option v-for="s in STATES" :key="s">{{ s }}</option></select></div>
          <div><label class="label" for="pj-city">City / area</label><input id="pj-city" v-model="job.city" class="input" /></div>
        </div>
        <div>
          <label class="label" for="pj-addr">Street address <span class="font-normal text-muted">(only shared with the artisan you hire)</span></label>
          <input id="pj-addr" v-model="job.address" class="input" />
        </div>
      </div>

      <!-- 4. Photos -->
      <div v-else-if="step === 3">
        <h2 class="text-lg font-semibold">Add photos or plans <span class="text-sm font-normal text-muted">(optional)</span></h2>
        <p class="mt-1 text-sm text-ink-soft">Photos help artisans quote accurately. Up to 10 images.</p>
        <div class="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
          <div v-for="(p, i) in job.photos" :key="p.url" class="relative aspect-square overflow-hidden rounded-xl">
            <img :src="p.url" :alt="p.name" class="size-full object-cover" />
            <button type="button" class="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-ink/70 text-white" aria-label="Remove" @click="removePhoto(i)"><X class="size-3.5" /></button>
          </div>
          <label v-if="job.photos.length < 10" class="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-muted transition hover:border-brand-400 hover:text-brand-600">
            <span class="flex flex-col items-center gap-1 text-xs font-medium"><ImagePlus class="size-6" />Add</span>
            <input type="file" accept="image/*" multiple class="sr-only" @change="addPhotos" />
          </label>
        </div>
      </div>

      <!-- 5. Review -->
      <div v-else>
        <h2 class="text-lg font-semibold">Review your job</h2>
        <dl class="mt-5 divide-y divide-line rounded-xl border border-line text-sm">
          <div v-for="[k, v, s] in [
            ['Category', category?.name, 0], ['Headline', job.title, 1], ['Description', job.description, 1],
            ['Size & timing', `${scopes.find((x) => x.k === job.scope).l} · ${timings.find((t) => t[0] === job.when)[1]}${job.urgent ? ' · Urgent' : ''}`, 1],
            ['Budget', `${naira(job.budgetMin)} – ${naira(job.budgetMax)}`, 2], ['Location', [job.city, job.state].filter(Boolean).join(', '), 2],
            ['Photos', job.photos.length ? `${job.photos.length} attached` : 'None', 3],
          ]" :key="k" class="grid gap-1 p-4 sm:grid-cols-[140px_1fr_auto] sm:gap-4">
            <dt class="text-muted">{{ k }}</dt>
            <dd class="font-medium whitespace-pre-line">{{ v }}</dd>
            <button type="button" class="justify-self-start text-xs font-semibold text-brand-600 hover:underline" @click="step = s">Edit</button>
          </div>
        </dl>
      </div>

      <div class="mt-8 flex items-center justify-between border-t border-line pt-6">
        <AppButton v-if="step > 0" type="button" variant="ghost" @click="step--"><ArrowLeft class="size-4" /> Back</AppButton>
        <span v-else />
        <AppButton type="submit" size="lg" :disabled="!canNext || posting">
          <Loader2 v-if="posting" class="size-4 animate-spin" />
          <template v-if="step < steps.length - 1">Continue <ArrowRight class="size-4" /></template>
          <template v-else-if="!posting"><Check class="size-4" /> Post job</template>
          <template v-else>Posting…</template>
        </AppButton>
      </div>
    </form>
  </div>
</template>
