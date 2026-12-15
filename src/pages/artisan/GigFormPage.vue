<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ImagePlus, X, Loader2, Lightbulb, MapPin, Clock, Star, BadgeCheck } from 'lucide-vue-next'
import { CATEGORIES, artisanById } from '@/data/catalog'
import { ARTISAN_ID } from '@/data/artisanAccount'
import { naira } from '@/lib/format'
import { useGigsStore } from '@/stores/gigs'
import AppButton from '@/components/ui/AppButton.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'

const props = defineProps({ id: String })
const router = useRouter()
const store = useGigsStore()
const me = artisanById(ARTISAN_ID)
const existing = props.id ? store.byId(props.id) : null

const SKILLS = ['Woodworking', 'Cabinetry', 'Furniture making', 'Wood finishing', 'Upholstery', 'Repair', 'Installation', 'Design', 'Wood carving', 'Customisation']
const form = reactive(existing
  ? { ...existing, skills: [...existing.skills], images: [...existing.images] }
  : { title: '', category: 'carpentry', description: '', pricing: 'fixed', price: '', deliveryDays: 7, revisions: 1, travel: true, skills: [], images: [] })
const saving = ref(false)
const touched = ref(false)

const errors = computed(() => ({
  title: form.title.trim().length < 10 ? 'At least 10 characters' : null,
  description: form.description.trim().length < 40 ? 'At least 40 characters' : null,
  price: !(Number(form.price) > 0) ? 'Enter a price' : null,
  skills: !form.skills.length ? 'Pick at least one' : null,
}))
const valid = computed(() => !Object.values(errors.value).some(Boolean))
const category = computed(() => CATEGORIES.find((c) => c.slug === form.category))

function toggleSkill(s) {
  const i = form.skills.indexOf(s)
  if (i > -1) form.skills.splice(i, 1)
  else if (form.skills.length < 5) form.skills.push(s)
}
function addImages(e) {
  for (const f of [...e.target.files].slice(0, 6 - form.images.length)) form.images.push(URL.createObjectURL(f))
}
async function submit() {
  touched.value = true
  if (!valid.value) return
  saving.value = true
  const gig = await store.save({ ...form, price: Number(form.price) })
  router.push(`/artisan/gigs/${gig.id}`)
}
</script>

<template>
  <div>
    <RouterLink to="/artisan/gigs" class="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"><ArrowLeft class="size-4" /> My gigs</RouterLink>
    <h1 class="text-2xl font-bold tracking-tight">{{ existing ? 'Edit gig' : 'Create a gig' }}</h1>
    <p class="mt-1 text-sm text-ink-soft">A clear, specific gig gets you booked directly, with no bidding needed.</p>

    <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">
      <form class="space-y-6" novalidate @submit.prevent="submit">
        <section class="card space-y-5 p-6">
          <h2 class="font-semibold">Basics</h2>
          <div>
            <label class="label" for="g-title">Gig title</label>
            <input id="g-title" v-model="form.title" maxlength="80" class="input" placeholder="e.g. I will build a custom wardrobe for your bedroom" :class="touched && errors.title && '!border-rose-400'" />
            <p class="mt-1 flex justify-between text-xs" :class="touched && errors.title ? 'text-rose-600' : 'text-muted'"><span>{{ touched && errors.title ? errors.title : 'Start with what you deliver, e.g. “I will…”' }}</span><span class="tabular">{{ form.title.length }}/80</span></p>
          </div>
          <div>
            <label class="label" for="g-cat">Category</label>
            <select id="g-cat" v-model="form.category" class="input"><option v-for="c in CATEGORIES" :key="c.slug" :value="c.slug">{{ c.name }}</option></select>
          </div>
          <div>
            <label class="label" for="g-desc">Description</label>
            <textarea id="g-desc" v-model="form.description" rows="5" maxlength="800" class="input" placeholder="What’s included, materials, how you work, what you need from the client…" :class="touched && errors.description && '!border-rose-400'" />
            <p class="mt-1 flex justify-between text-xs" :class="touched && errors.description ? 'text-rose-600' : 'text-muted'"><span>{{ touched && errors.description ? errors.description : 'Be specific: it helps the right clients find you.' }}</span><span class="tabular">{{ form.description.length }}/800</span></p>
          </div>
          <div>
            <span class="label">Skills <span class="font-normal text-muted">(up to 5)</span></span>
            <div class="flex flex-wrap gap-2">
              <button v-for="s in SKILLS" :key="s" type="button" class="chip" :class="form.skills.includes(s) && 'chip-active'" @click="toggleSkill(s)">{{ s }}</button>
            </div>
            <p v-if="touched && errors.skills" class="mt-1 text-xs text-rose-600">{{ errors.skills }}</p>
          </div>
        </section>

        <section class="card space-y-5 p-6">
          <h2 class="font-semibold">Pricing &amp; delivery</h2>
          <div class="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-1 sm:w-80">
            <button v-for="p in [['fixed', 'Fixed price'], ['hourly', 'Hourly rate']]" :key="p[0]" type="button" class="rounded-lg py-2 text-sm font-semibold" :class="form.pricing === p[0] ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-soft'" @click="form.pricing = p[0]">{{ p[1] }}</button>
          </div>
          <div class="grid gap-4 sm:grid-cols-3">
            <div>
              <label class="label" for="g-price">{{ form.pricing === 'fixed' ? 'Starting price' : 'Rate per hour' }}</label>
              <div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted">₦</span><input id="g-price" v-model.number="form.price" type="number" min="0" class="input pl-8 tabular" :class="touched && errors.price && '!border-rose-400'" /></div>
              <p v-if="touched && errors.price" class="mt-1 text-xs text-rose-600">{{ errors.price }}</p>
            </div>
            <div>
              <label class="label" for="g-days">Delivery time</label>
              <select id="g-days" v-model.number="form.deliveryDays" class="input"><option v-for="d in [1, 3, 7, 14, 21, 30]" :key="d" :value="d">{{ d }} day{{ d > 1 ? 's' : '' }}</option></select>
            </div>
            <div>
              <label class="label" for="g-rev">Free revisions</label>
              <select id="g-rev" v-model.number="form.revisions" class="input"><option v-for="r in [0, 1, 2, 3]" :key="r" :value="r">{{ r }}</option></select>
            </div>
          </div>
          <p class="flex items-start gap-1.5 text-xs text-muted"><Lightbulb class="mt-0.5 size-3.5 shrink-0 text-amber-500" /> {{ category.name }} gigs in Lagos typically start between {{ naira(8000) }} and {{ naira(60000) }}.</p>
          <div class="rounded-xl border border-line p-4">
            <ToggleSwitch v-model="form.travel" label="I travel to the client’s location" />
            <p class="mt-1 text-xs text-muted">Within your {{ me.serviceRadiusKm }} km service area. Turn off if clients come to your workshop.</p>
          </div>
        </section>

        <section class="card p-6">
          <h2 class="font-semibold">Photos</h2>
          <p class="mt-1 text-sm text-ink-soft">Show real examples of your work. The first photo is the cover. Up to 6.</p>
          <div class="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
            <div v-for="(img, i) in form.images" :key="img" class="relative aspect-square overflow-hidden rounded-xl">
              <img :src="img" alt="" class="size-full object-cover" />
              <span v-if="!i" class="absolute bottom-1 left-1 rounded bg-ink/70 px-1.5 text-[10px] font-semibold text-white">Cover</span>
              <button type="button" class="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-ink/70 text-white" aria-label="Remove" @click="form.images.splice(i, 1)"><X class="size-3.5" /></button>
            </div>
            <label v-if="form.images.length < 6" class="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-line text-muted hover:border-brand-400 hover:text-brand-600">
              <ImagePlus class="size-6" /><input type="file" accept="image/*" multiple class="sr-only" @change="addImages" />
            </label>
          </div>
        </section>

        <div class="flex justify-end gap-2">
          <AppButton to="/artisan/gigs" variant="ghost">Cancel</AppButton>
          <AppButton type="submit" size="lg" :disabled="saving"><Loader2 v-if="saving" class="size-4 animate-spin" />{{ existing ? 'Save changes' : 'Publish gig' }}</AppButton>
        </div>
      </form>

      <!-- Live preview -->
      <aside>
        <div class="sticky top-24">
          <p class="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Preview</p>
          <div class="card overflow-hidden">
            <div class="relative aspect-[16/10] bg-gradient-to-br from-brand-50 to-brand-100">
              <img v-if="form.images[0]" :src="form.images[0]" alt="" class="size-full object-cover" />
              <CategoryIcon v-else :name="category.icon" class="absolute -right-4 -bottom-6 size-36 text-brand-200" />
            </div>
            <div class="p-4">
              <div class="flex items-center gap-2">
                <UserAvatar :name="me.name" size="sm" :verified="me.verified" />
                <span class="text-sm font-semibold">{{ me.name }}</span>
                <BadgeCheck v-if="me.topRated" class="ml-auto size-4 text-amber-500" />
              </div>
              <p class="mt-3 line-clamp-2 font-semibold" :class="!form.title && 'text-muted'">{{ form.title || 'Your gig title' }}</p>
              <p class="mt-1 line-clamp-3 text-sm text-ink-soft">{{ form.description || 'Your description will appear here.' }}</p>
              <div class="mt-3 flex flex-wrap gap-1">
                <span v-for="s in form.skills" :key="s" class="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">{{ s }}</span>
              </div>
              <div class="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                <span class="flex gap-3">
                  <span class="inline-flex items-center gap-1"><Star class="size-3.5 fill-sun-400 text-sun-400" />{{ me.rating }}</span>
                  <span class="inline-flex items-center gap-1"><Clock class="size-3.5" />{{ form.deliveryDays }}d</span>
                  <span v-if="form.travel" class="inline-flex items-center gap-1"><MapPin class="size-3.5" />Travels</span>
                </span>
                <span class="text-sm font-bold text-ink tabular">{{ form.price ? (form.pricing === 'hourly' ? `${naira(form.price)}/hr` : naira(form.price)) : '₦—' }}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
