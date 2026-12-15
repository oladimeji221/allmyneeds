<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MapPin, Clock, Users, Search, CheckCircle2, Loader2, Send, Wifi, Sparkles } from 'lucide-vue-next'
import { JOBS, categoryBySlug, CATEGORIES } from '@/data/catalog'
import { naira, timeAgo } from '@/lib/format'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'

const route = useRoute()
const router = useRouter()
const store = useArtisanJobsStore()
const MY_CATS = ['carpentry', 'construction', 'painting']

const tab = ref('matched')
const q = ref('')
const cat = ref('')
const list = computed(() => {
  const s = q.value.toLowerCase()
  return JOBS.filter((j) =>
    (tab.value === 'matched' ? MY_CATS.includes(j.category) : tab.value === 'quoted' ? !!store.quotes[j.id] : true) &&
    (!cat.value || j.category === cat.value) &&
    (!s || `${j.title} ${j.summary} ${j.city}`.toLowerCase().includes(s)),
  )
})
const quotedCount = computed(() => Object.keys(store.quotes).length)

// ---- Lead detail + quote ----
const lead = computed(() => JOBS.find((j) => j.id === route.query.lead))
const open = computed({ get: () => !!lead.value, set: (v) => !v && router.replace({ query: {} }) })
const quote = reactive({ amount: null, days: 7, note: '' })
const sending = ref(false)
watch(lead, (l) => { if (l) Object.assign(quote, { amount: Math.round((l.salaryMin + l.salaryMax) / 2 / 1000) * 1000, days: 7, note: '' }) }, { immediate: true })
async function send() {
  sending.value = true
  await store.sendQuote(lead.value.id, { ...quote })
  sending.value = false
}
</script>

<template>
  <div>
    <DashTitle title="Job leads" subtitle="Jobs posted by clients. Send a quote to win the work." />

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-card">
        <button v-for="t in [['matched', 'For you'], ['all', 'All jobs'], ['quoted', `Quoted (${quotedCount})`]]" :key="t[0]" class="rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap" :class="tab === t[0] ? 'bg-brand-600 text-white' : 'text-ink-soft'" @click="tab = t[0]">{{ t[1] }}</button>
      </div>
      <div class="flex w-full gap-2 sm:w-auto">
        <select v-model="cat" class="input h-10 w-auto py-0" aria-label="Category"><option value="">All categories</option><option v-for="c in CATEGORIES" :key="c.slug" :value="c.slug">{{ c.name }}</option></select>
        <label class="relative flex-1 sm:w-56">
          <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input v-model="q" type="search" placeholder="Search leads" class="input h-10 py-0 pl-9" />
        </label>
      </div>
    </div>

    <p v-if="tab === 'matched'" class="mt-4 flex items-center gap-2 text-sm text-ink-soft"><Sparkles class="size-4 text-brand-500" /> Matched to your skills: Carpentry, Building &amp; Construction, Painting</p>

    <div class="mt-4 grid gap-3">
      <RouterLink v-for="j in list" :key="j.id" :to="{ query: { lead: j.id } }" class="card flex gap-4 p-5 transition hover:border-brand-200 hover:shadow-lift">
        <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><CategoryIcon :name="categoryBySlug(j.category).icon" class="size-5" /></span>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-semibold">{{ j.title }}</p>
            <span v-if="j.urgent" class="rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-600">Urgent</span>
            <span v-if="store.quotes[j.id]" class="inline-flex items-center gap-1 rounded-md bg-mint-50 px-1.5 py-0.5 text-[11px] font-semibold text-mint-600"><CheckCircle2 class="size-3" />Quoted {{ naira(store.quotes[j.id].amount) }}</span>
          </div>
          <p class="mt-1 line-clamp-1 text-sm text-ink-soft">{{ j.summary }}</p>
          <p class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <span class="inline-flex items-center gap-1"><component :is="j.remote ? Wifi : MapPin" class="size-3.5" />{{ j.remote ? 'Remote' : `${j.city}, ${j.state}` }}</span>
            <span class="inline-flex items-center gap-1"><Clock class="size-3.5" />{{ timeAgo(j.posted) }}</span>
            <span class="inline-flex items-center gap-1"><Users class="size-3.5" />{{ j.applicants }} quotes</span>
          </p>
        </div>
        <div class="hidden text-right sm:block">
          <p class="text-sm font-bold tabular">{{ naira(j.salaryMin) }} – {{ naira(j.salaryMax) }}</p>
          <p class="text-xs text-muted">{{ j.period === 'month' ? 'per month' : 'budget' }}</p>
        </div>
      </RouterLink>
      <div v-if="!list.length" class="card py-14 text-center text-sm text-muted">{{ tab === 'quoted' ? 'You haven’t sent any quotes yet.' : 'No leads match your filters.' }}</div>
    </div>

    <AppModal v-model="open" :title="lead?.title" size="lg">
      <div v-if="lead" class="p-5">
        <p class="flex flex-wrap gap-x-4 text-sm text-muted">
          <span>{{ lead.company }}</span>
          <span class="inline-flex items-center gap-1"><MapPin class="size-4" />{{ lead.city }}, {{ lead.state }}</span>
          <span>Budget {{ naira(lead.salaryMin) }} – {{ naira(lead.salaryMax) }}</span>
        </p>
        <p class="mt-4 text-sm leading-relaxed text-ink-soft">{{ lead.description }}</p>
        <ul class="mt-3 space-y-1.5 text-sm text-ink-soft"><li v-for="r in lead.responsibilities" :key="r" class="flex gap-2"><span class="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />{{ r }}</li></ul>

        <div v-if="store.quotes[lead.id]" class="mt-6 flex items-start gap-3 rounded-2xl bg-mint-50 p-4">
          <CheckCircle2 class="size-5 shrink-0 text-mint-600" />
          <div class="text-sm"><p class="font-semibold">Quote sent: {{ naira(store.quotes[lead.id].amount) }} · {{ store.quotes[lead.id].days }} days</p><p class="text-ink-soft">We’ll notify you when the client responds.</p></div>
        </div>
        <form v-else class="mt-6 rounded-2xl border border-line p-4" @submit.prevent="send">
          <h3 class="font-semibold">Send a quote</h3>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <div><label class="label" for="q-amt">Your price</label><div class="relative"><span class="absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted">₦</span><input id="q-amt" v-model.number="quote.amount" type="number" min="1" required class="input pl-8 tabular" /></div></div>
            <div><label class="label" for="q-days">Time to complete</label><select id="q-days" v-model.number="quote.days" class="input"><option v-for="d in [1, 2, 3, 5, 7, 10, 14, 21, 30]" :key="d" :value="d">{{ d }} day{{ d > 1 ? 's' : '' }}</option></select></div>
          </div>
          <label class="label mt-3" for="q-note">Message to the client</label>
          <textarea id="q-note" v-model="quote.note" rows="3" required minlength="20" class="input" placeholder="Why you’re a good fit, what’s included, when you can start…" />
          <p class="mt-1 text-xs text-muted">Quotes that mention similar past work are 2× more likely to be accepted.</p>
          <AppButton type="submit" block class="mt-4" :disabled="sending || !quote.amount || quote.note.trim().length < 20"><Loader2 v-if="sending" class="size-4 animate-spin" /><Send v-else class="size-4" /> Send quote</AppButton>
        </form>
      </div>
    </AppModal>
  </div>
</template>
