<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Search, MapPin, ArrowRight, ShieldCheck, Lock, BadgeCheck, CheckCircle2, Smartphone, Wifi, Zap, Tv,
  MessageCircle, Star, Quote, ScanFace, FileText, Scale, Landmark, Navigation, Bell, Sparkles, Clock,
} from 'lucide-vue-next'
import { ARTISANS, CATEGORIES, JOBS, LISTINGS, PLATFORM_STATS, STATES, PHOTOS } from '@/data/catalog'
import { compact, cdn } from '@/lib/format'
import AppButton from '@/components/ui/AppButton.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import ArtisanCard from '@/components/ArtisanCard.vue'
import JobCard from '@/components/JobCard.vue'
import ListingCard from '@/components/ListingCard.vue'

const router = useRouter()

// --- Hero search -------------------------------------------------------
const modes = [
  { key: 'artisans', label: 'Hire a pro', placeholder: 'Plumber, tailor, electrician…', cta: 'Find pros' },
  { key: 'jobs', label: 'Find work', placeholder: 'Job title or skill…', cta: 'Find jobs' },
]
const mode = ref('artisans')
const q = ref('')
const state = ref('')
const activeMode = computed(() => modes.find((m) => m.key === mode.value))
function search() {
  router.push({ name: mode.value, query: { ...(q.value && { q: q.value }), ...(state.value && { state: state.value }) } })
}
const heroArtisans = ARTISANS.slice(0, 4)
const spotlight = ARTISANS.find((a) => a.id === 'ibrahim-musa') ?? ARTISANS[0]

// --- Featured artisans -------------------------------------------------
const artisanTabs = [
  { key: 'all', label: 'All', fn: () => true },
  { key: 'top', label: 'Top rated', fn: (a) => a.topRated },
  { key: 'available', label: 'Available now', fn: (a) => a.available },
  { key: 'new', label: 'New on AllMyNeeds', fn: (a) => Date.now() - new Date(a.joined) < 120 * 86_400_000 },
]
const artisanTab = ref('all')
const featuredArtisans = computed(() => ARTISANS.filter(artisanTabs.find((t) => t.key === artisanTab.value).fn).slice(0, 8))

// --- Jobs --------------------------------------------------------------
const jobTabs = {
  latest: { label: 'Latest', list: () => [...JOBS].sort((a, b) => new Date(b.posted) - new Date(a.posted)) },
  pay: { label: 'Top paying', list: () => [...JOBS].sort((a, b) => b.salaryMax - a.salaryMax) },
  urgent: { label: 'Urgent', list: () => JOBS.filter((j) => j.urgent) },
}
const jobTab = ref('latest')
const jobList = computed(() => jobTabs[jobTab.value].list().slice(0, 4))

const steps = [
  { icon: Search, title: 'Tell us what you need', text: 'Search verified artisans or post a job in two minutes. Free, with no obligation.' },
  { icon: MessageCircle, title: 'Compare & chat', text: 'See ratings, past work and prices, then agree on scope directly in chat.' },
  { icon: Lock, title: 'Pay into escrow', text: 'Your money is held safely and only released when you confirm the job is done.' },
]

const testimonials = [
  { name: 'Aisha Bello', role: 'Homeowner, Lagos', text: 'Found a carpenter in an hour and the escrow gave me peace of mind. The dining table is perfect.', rating: 5 },
  { name: 'Ibrahim Musa', role: 'Electrician, Kano', text: 'I’ve doubled my monthly jobs since joining. Clients pay on time because the money is already held.', rating: 5 },
  { name: 'Chioma Nnaji', role: 'Small business owner, Abuja', text: 'I posted one job for office cleaning and had four quotes before lunch. Paying through the app just feels safer.', rating: 5 },
]

// Nearby pros visual: fixed positions so the "map" looks the same on every render.
const pins = [
  { x: 22, y: 30, n: 'AO' }, { x: 64, y: 22, n: 'IM' }, { x: 78, y: 58, n: 'CE' }, { x: 36, y: 70, n: 'FA' }, { x: 52, y: 46, n: 'you' },
]
</script>

<template>
  <!-- ============================== HERO ============================== -->
  <section class="relative overflow-hidden bg-white">
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_90%_20%,var(--color-brand-100),transparent),radial-gradient(40%_50%_at_0%_100%,var(--color-mint-50),transparent)]" />
    <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(ellipse_at_30%_40%,black,transparent_70%)]" />

    <div class="container-x relative grid items-center gap-12 pt-12 pb-16 lg:grid-cols-[1.1fr_1fr] lg:pt-16 lg:pb-24">
      <div class="min-w-0">
        <span class="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
          <span class="relative flex size-2"><span class="absolute inline-flex size-full animate-ping rounded-full bg-mint-500 opacity-60" /><span class="relative inline-flex size-2 rounded-full bg-mint-500" /></span>
          {{ compact(PLATFORM_STATS.artisans) }}+ verified artisans across Nigeria
        </span>
        <h1 class="mt-5 text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.6rem] lg:leading-[1.04]">
          Skilled hands you can trust.
          <span class="relative isolate text-brand-600 sm:whitespace-nowrap">
            Pay only when it’s done.
            <svg class="absolute -bottom-3 left-0 -z-10 hidden w-full text-sun-400 sm:block" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9C60 3 140 2 298 7" stroke="currentColor" stroke-width="4" stroke-linecap="round" /></svg>
          </span>
        </h1>
        <p class="mt-6 max-w-xl text-lg text-ink-soft">
          Book ID-verified carpenters, electricians, tailors and more. Your money waits safely in escrow until you’re happy with the work.
        </p>

        <!-- Search -->
        <div class="mt-8 max-w-2xl">
          <div class="inline-flex rounded-xl bg-canvas p-1" role="tablist">
            <button v-for="m in modes" :key="m.key" role="tab" :aria-selected="mode === m.key"
              class="rounded-lg px-4 py-1.5 text-sm font-semibold transition" :class="mode === m.key ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-soft hover:text-ink'"
              @click="mode = m.key">{{ m.label }}</button>
          </div>
          <form class="mt-2 flex flex-col gap-2 rounded-2xl border border-line bg-white p-2 shadow-lift sm:flex-row" @submit.prevent="search">
            <label class="flex flex-1 items-center gap-2 px-3">
              <Search class="size-5 shrink-0 text-muted" />
              <input v-model="q" :placeholder="activeMode.placeholder" class="h-11 w-full bg-transparent text-[15px] outline-none placeholder:text-muted" aria-label="What do you need?" />
            </label>
            <label class="flex items-center gap-2 border-line px-3 sm:w-44 sm:border-l">
              <MapPin class="size-5 shrink-0 text-muted" />
              <select v-model="state" class="h-11 w-full bg-transparent text-sm outline-none" aria-label="Location">
                <option value="">All Nigeria</option>
                <option v-for="s in STATES" :key="s">{{ s }}</option>
              </select>
            </label>
            <AppButton type="submit" size="lg">{{ activeMode.cta }}</AppButton>
          </form>
          <div class="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span class="text-muted">Popular:</span>
            <RouterLink v-for="c in CATEGORIES.slice(0, 5)" :key="c.slug" :to="{ name: 'artisans', query: { category: c.slug } }" class="chip">{{ c.name }}</RouterLink>
          </div>
        </div>

        <!-- Social proof -->
        <div class="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div class="flex items-center gap-3">
            <div class="flex -space-x-2.5">
              <UserAvatar v-for="a in heroArtisans" :key="a.id" :name="a.name" size="sm" />
            </div>
            <div class="text-sm leading-tight">
              <p class="flex items-center gap-1 font-semibold"><Star class="size-4 fill-sun-400 text-sun-400" /> {{ PLATFORM_STATS.rating }} average rating</p>
              <p class="text-muted">from clients across 36 states + FCT</p>
            </div>
          </div>
          <div class="text-sm leading-tight">
            <p class="font-semibold tabular">₦{{ compact(PLATFORM_STATS.paidOut) }}+</p>
            <p class="text-muted">paid out safely through escrow</p>
          </div>
        </div>
      </div>

      <!-- Visual: real artisan + the moments that make AllMyNeeds different -->
      <div class="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
        <div class="relative mx-auto aspect-[4/5] w-[82%] max-w-sm overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] bg-brand-500 shadow-lift">
          <div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,var(--color-brand-300),transparent_65%)]" />
          <img :src="cdn(PHOTOS.artisan, 720)" alt="" class="relative size-full object-cover object-top" fetchpriority="high" />
        </div>

        <!-- Verified artisan -->
        <div class="animate-float absolute top-[8%] -left-2 hidden w-56 sm:block rounded-2xl bg-white p-3 shadow-lift ring-1 ring-line sm:-left-6">
          <div class="flex items-center gap-2.5">
            <UserAvatar :name="spotlight.name" size="sm" verified />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold">{{ spotlight.name }}</p>
              <p class="truncate text-[11px] text-muted">{{ spotlight.title }} · {{ spotlight.city }}</p>
            </div>
            <span class="inline-flex items-center gap-0.5 text-[11px] font-semibold"><Star class="size-3 fill-sun-400 text-sun-400" />{{ spotlight.rating }}</span>
          </div>
          <p class="mt-2 flex items-center gap-1.5 rounded-lg bg-mint-50 px-2 py-1 text-[11px] font-semibold text-mint-600"><ScanFace class="size-3.5" /> ID & selfie verified</p>
        </div>

        <!-- Quotes -->
        <div class="animate-float-slow absolute top-[42%] -right-1 hidden w-60 sm:block rounded-2xl bg-white p-3.5 shadow-lift ring-1 ring-line sm:-right-4">
          <p class="flex items-center gap-1.5 text-[11px] font-semibold text-brand-700"><Bell class="size-3.5" /> New quotes</p>
          <p class="mt-1 text-sm font-semibold">Fix leaking kitchen sink</p>
          <div class="mt-2 flex items-center justify-between">
            <div class="flex -space-x-2"><UserAvatar v-for="n in ['Chinedu Eze', 'Musa Bello', 'Tola Ade']" :key="n" :name="n" size="sm" /></div>
            <span class="text-xs text-muted">3 quotes · 14 min</span>
          </div>
        </div>

        <!-- Escrow -->
        <div class="animate-float absolute -bottom-4 left-0 w-64 rounded-2xl bg-ink p-4 text-white shadow-lift sm:left-2">
          <div class="flex items-center justify-between">
            <p class="text-[11px] text-white/60">Custom wardrobe · Ikeja</p>
            <span class="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold"><Lock class="size-3" /> In escrow</span>
          </div>
          <p class="mt-1 text-2xl font-bold tabular">₦185,000</p>
          <div class="mt-3 flex items-center gap-1">
            <span v-for="i in 4" :key="i" class="h-1 flex-1 rounded-full" :class="i <= 3 ? 'bg-sun-400' : 'bg-white/15'" />
          </div>
          <p class="mt-2 text-[11px] text-white/60">Released to the artisan when you approve</p>
        </div>
      </div>
    </div>
  </section>

  <!-- ========================= CATEGORY MARQUEE ======================== -->
  <section class="border-y border-line bg-white py-4" aria-label="Popular services">
    <div class="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div class="animate-marquee flex w-max gap-3">
        <RouterLink v-for="(c, i) in [...CATEGORIES, ...CATEGORIES]" :key="i" :to="{ name: 'artisans', query: { category: c.slug } }" :tabindex="i >= CATEGORIES.length ? -1 : undefined"
          class="inline-flex shrink-0 items-center gap-2 rounded-full bg-canvas px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-brand-50 hover:text-brand-700">
          <CategoryIcon :name="c.icon" class="size-4 text-brand-500" /> {{ c.name }}
          <span class="text-xs text-muted tabular">{{ c.count.toLocaleString() }}</span>
        </RouterLink>
      </div>
    </div>
  </section>

  <!-- ============================ WHY US (BENTO) ====================== -->
  <section class="container-x pt-20">
    <div class="max-w-2xl">
      <p class="eyebrow">Why AllMyNeeds</p>
      <h2 class="mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl">Built for the way work really gets done in Nigeria</h2>
      <p class="mt-3 text-ink-soft">No more paying upfront and hoping. No more “my guy” who disappears. Here’s what’s different.</p>
    </div>

    <div class="mt-10 grid gap-4 md:grid-cols-6">
      <!-- Escrow (large) -->
      <article class="relative overflow-hidden rounded-3xl bg-brand-900 p-7 text-white md:col-span-4 md:row-span-2">
        <div class="pointer-events-none absolute -top-20 -right-20 size-80 rounded-full bg-[radial-gradient(closest-side,var(--color-brand-500),transparent)] opacity-80" />
        <span class="relative grid size-11 place-items-center rounded-xl bg-white/10"><ShieldCheck class="size-5" /></span>
        <h3 class="relative mt-5 text-2xl font-bold">Your money waits in escrow</h3>
        <p class="relative mt-2 max-w-md text-brand-200">Pay into AllMyNeeds, not into a stranger’s account. The artisan sees the money is there, starts with confidence, and gets paid the moment you approve.</p>
        <ol class="relative mt-8 grid gap-3 sm:grid-cols-4">
          <li v-for="(s, i) in ['You book & pay', 'Funds held safely', 'Work gets done', 'You approve, they’re paid']" :key="s" class="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <span class="grid size-7 place-items-center rounded-full text-xs font-bold" :class="i === 3 ? 'bg-mint-500' : 'bg-white/15'">{{ i + 1 }}</span>
            <p class="mt-3 text-sm font-medium">{{ s }}</p>
          </li>
        </ol>
        <p class="relative mt-6 flex items-center gap-2 text-sm text-brand-200"><Clock class="size-4" /> Not happy? Open a dispute and the money stays frozen until it’s settled.</p>
      </article>

      <!-- Verified -->
      <article class="card p-6 md:col-span-2">
        <span class="grid size-11 place-items-center rounded-xl bg-mint-50 text-mint-600"><BadgeCheck class="size-5" /></span>
        <h3 class="mt-4 text-lg font-bold">Real people, verified</h3>
        <p class="mt-1.5 text-sm text-ink-soft">Every artisan passes an ID check and a live selfie match before they get the blue badge.</p>
      </article>

      <!-- Quotes -->
      <article class="card p-6 md:col-span-2">
        <span class="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-600"><FileText class="size-5" /></span>
        <h3 class="mt-4 text-lg font-bold">Post once, compare quotes</h3>
        <p class="mt-1.5 text-sm text-ink-soft">Describe the job and let nearby pros come to you with prices and timelines.</p>
      </article>

      <!-- Nearby -->
      <article class="card overflow-hidden md:col-span-2">
        <div class="relative h-36 bg-[radial-gradient(circle,var(--color-line)_1px,transparent_1px)] bg-[size:14px_14px]">
          <div class="absolute top-1/2 left-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-100/60 ring-1 ring-brand-200" />
          <span v-for="p in pins" :key="p.n" class="absolute -translate-x-1/2 -translate-y-1/2" :style="{ left: p.x + '%', top: p.y + '%' }">
            <span v-if="p.n === 'you'" class="grid size-6 place-items-center rounded-full bg-brand-600 ring-4 ring-white"><Navigation class="size-3 fill-white text-white" /></span>
            <span v-else class="grid size-8 place-items-center rounded-full bg-white text-[10px] font-bold text-brand-700 shadow-card ring-2 ring-white">{{ p.n }}</span>
          </span>
        </div>
        <div class="p-6 pt-4">
          <h3 class="text-lg font-bold">Pros near you</h3>
          <p class="mt-1.5 text-sm text-ink-soft">Filter by state and city to find someone who can come today, not next week.</p>
        </div>
      </article>

      <!-- Disputes -->
      <article class="card p-6 md:col-span-2">
        <span class="grid size-11 place-items-center rounded-xl bg-violet-50 text-violet-600"><Scale class="size-5" /></span>
        <h3 class="mt-4 text-lg font-bold">Fair, human disputes</h3>
        <p class="mt-1.5 text-sm text-ink-soft">If something goes wrong, our team reviews both sides and decides: release, refund or split.</p>
      </article>

      <!-- Payouts -->
      <article class="card p-6 md:col-span-2">
        <span class="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Landmark class="size-5" /></span>
        <h3 class="mt-4 text-lg font-bold">Artisans get paid fast</h3>
        <p class="mt-1.5 text-sm text-ink-soft">Withdraw earnings to any Nigerian bank. No chasing clients for balance payments.</p>
      </article>
    </div>
  </section>

  <!-- ============================ CATEGORIES =========================== -->
  <section class="container-x pt-24">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow">Categories</p>
        <h2 class="mt-2 text-3xl font-bold tracking-tight">What do you need done?</h2>
      </div>
      <RouterLink to="/artisans" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition-all hover:gap-2">All categories <ArrowRight class="size-4" /></RouterLink>
    </div>
    <div class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
      <RouterLink v-for="c in CATEGORIES.slice(0, 8)" :key="c.slug" :to="{ name: 'artisans', query: { category: c.slug } }"
        class="group flex flex-col items-center gap-3 rounded-2xl border border-transparent p-4 text-center transition hover:border-line hover:bg-white hover:shadow-card">
        <span class="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:scale-105 group-hover:bg-brand-600 group-hover:text-white">
          <CategoryIcon :name="c.icon" class="size-6" />
        </span>
        <span>
          <span class="block text-sm font-semibold leading-tight">{{ c.name }}</span>
          <span class="mt-0.5 block text-xs text-muted tabular">{{ c.count.toLocaleString() }} pros</span>
        </span>
      </RouterLink>
    </div>
  </section>

  <!-- ========================= FEATURED ARTISANS ======================== -->
  <section class="container-x pt-20">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow">Artisans</p>
        <h2 class="mt-2 text-3xl font-bold tracking-tight">Pros clients keep coming back to</h2>
      </div>
      <div class="flex flex-wrap gap-2">
        <button v-for="t in artisanTabs" :key="t.key" class="chip" :class="artisanTab === t.key && 'chip-active'" @click="artisanTab = t.key">{{ t.label }}</button>
      </div>
    </div>
    <TransitionGroup tag="div" name="fade" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <ArtisanCard v-for="a in featuredArtisans" :key="a.id" :artisan="a" />
    </TransitionGroup>
    <div class="mt-8 text-center">
      <AppButton to="/artisans" variant="secondary">Browse all artisans <ArrowRight class="size-4" /></AppButton>
    </div>
  </section>

  <!-- =========================== HOW IT WORKS ========================== -->
  <section class="container-x pt-24">
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-900 px-6 py-14 text-white sm:px-12">
      <div class="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-[radial-gradient(closest-side,var(--color-sun-400),transparent)] opacity-40" />
      <div class="relative grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p class="text-xs font-semibold tracking-[0.14em] text-brand-200 uppercase">How it works</p>
          <h2 class="mt-3 text-3xl font-bold tracking-tight text-balance">From “I need someone” to “job done” in three steps</h2>
          <div class="mt-8 flex flex-wrap gap-3">
            <AppButton to="/post-job" class="!bg-white !text-brand-900 hover:!bg-brand-50">Post a job for free</AppButton>
            <AppButton to="/how-it-works" variant="ghost" class="!text-white hover:!bg-white/10">Learn more</AppButton>
          </div>
        </div>
        <ol class="grid gap-4 sm:grid-cols-3">
          <li v-for="(s, i) in steps" :key="s.title" class="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div class="flex items-center justify-between">
              <span class="grid size-11 place-items-center rounded-xl bg-white text-brand-700"><component :is="s.icon" class="size-5" /></span>
              <span class="text-4xl font-extrabold text-white/15">0{{ i + 1 }}</span>
            </div>
            <h3 class="mt-5 font-semibold">{{ s.title }}</h3>
            <p class="mt-2 text-sm text-brand-100/80">{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </div>
  </section>

  <!-- =========================== FIND WORK ============================= -->
  <section class="container-x grid items-start gap-10 pt-24 lg:grid-cols-[0.9fr_1.4fr]">
    <div class="relative overflow-hidden rounded-3xl bg-sun-400 lg:sticky lg:top-28">
      <img :src="cdn(PHOTOS.jobSeekers, 700)" alt="Two smiling young Nigerians" loading="lazy" class="aspect-[5/4] w-full object-cover object-top" />
      <div class="absolute inset-x-4 bottom-4 rounded-2xl bg-white p-4 shadow-lift">
        <p class="text-sm font-semibold">Looking for work?</p>
        <p class="mt-0.5 text-xs text-ink-soft">Full-time roles, contracts and one-off gigs, posted by real businesses and homeowners.</p>
        <AppButton to="/register" size="sm" class="mt-3">Create a free profile</AppButton>
      </div>
    </div>
    <div>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="eyebrow">Jobs</p>
          <h2 class="mt-2 text-3xl font-bold tracking-tight">Fresh opportunities</h2>
        </div>
        <div class="flex gap-1 rounded-xl bg-white p-1 shadow-card">
          <button v-for="(t, k) in jobTabs" :key="k" class="rounded-lg px-3 py-1.5 text-sm font-medium transition" :class="jobTab === k ? 'bg-brand-600 text-white' : 'text-ink-soft hover:text-ink'" @click="jobTab = k">{{ t.label }}</button>
        </div>
      </div>
      <div class="mt-6 grid gap-3">
        <JobCard v-for="j in jobList" :key="j.id" :job="j" compact />
      </div>
      <RouterLink to="/jobs" class="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition-all hover:gap-2">See all {{ JOBS.length }} open jobs <ArrowRight class="size-4" /></RouterLink>
    </div>
  </section>

  <!-- ============================ MARKETPLACE ========================== -->
  <section class="container-x pt-24">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="eyebrow">Marketplace</p>
        <h2 class="mt-2 text-3xl font-bold tracking-tight">Fresh on the marketplace</h2>
      </div>
      <RouterLink to="/marketplace" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition-all hover:gap-2">Visit marketplace <ArrowRight class="size-4" /></RouterLink>
    </div>
    <div class="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      <ListingCard v-for="l in LISTINGS.slice(0, 5)" :key="l.id" :listing="l" />
    </div>
  </section>

  <!-- =========================== TESTIMONIALS ========================== -->
  <section class="container-x pt-24">
    <div class="text-center">
      <p class="eyebrow">Stories</p>
      <h2 class="mt-2 text-3xl font-bold tracking-tight">Trusted by clients and artisans alike</h2>
    </div>
    <div class="mt-10 grid gap-5 md:grid-cols-3">
      <figure v-for="(t, i) in testimonials" :key="t.name" class="card relative p-6" :class="i === 1 && 'md:-translate-y-4 md:shadow-lift'">
        <Quote class="absolute top-5 right-5 size-8 text-brand-100" />
        <div class="flex gap-0.5"><Star v-for="s in t.rating" :key="s" class="size-4 fill-sun-400 text-sun-400" /></div>
        <blockquote class="mt-4 text-[15px] leading-relaxed text-ink">“{{ t.text }}”</blockquote>
        <figcaption class="mt-6 flex items-center gap-3">
          <UserAvatar :name="t.name" size="sm" />
          <span><span class="block text-sm font-semibold">{{ t.name }}</span><span class="block text-xs text-muted">{{ t.role }}</span></span>
        </figcaption>
      </figure>
    </div>
  </section>

  <!-- ===================== ALSO ON ALLMYNEEDS: BILLS ==================== -->
  <section class="container-x pt-24">
    <div class="flex flex-col gap-6 rounded-3xl border border-line bg-white p-6 sm:p-8 lg:flex-row lg:items-center">
      <div class="flex-1">
        <p class="inline-flex items-center gap-1.5 text-xs font-semibold text-muted"><Sparkles class="size-3.5 text-sun-400" /> Also on AllMyNeeds</p>
        <h2 class="mt-1.5 text-xl font-bold tracking-tight">Top up and pay bills from the same wallet</h2>
        <p class="mt-1 text-sm text-ink-soft">Already have a balance? Buy airtime and data, recharge prepaid meters and renew TV, with a little cashback each time.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <RouterLink v-for="b in [{ i: Smartphone, l: 'Airtime', to: '/dashboard/bills/airtime' }, { i: Wifi, l: 'Data', to: '/dashboard/bills/data' }, { i: Zap, l: 'Electricity', to: '/dashboard/bills/electricity' }, { i: Tv, l: 'TV', to: '/dashboard/bills/tv' }]" :key="b.l" :to="b.to"
          class="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink-soft transition hover:border-brand-300 hover:text-brand-700">
          <component :is="b.i" class="size-4" /> {{ b.l }}
        </RouterLink>
      </div>
    </div>
  </section>

  <!-- ============================ ARTISAN CTA ========================== -->
  <section class="container-x pt-10">
    <div class="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-ink p-8 text-white sm:p-12 lg:grid-cols-2">
      <div class="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[radial-gradient(closest-side,var(--color-brand-500),transparent)] opacity-60" />
      <div class="relative">
        <p class="text-xs font-semibold tracking-[0.14em] text-sun-400 uppercase">For artisans</p>
        <h2 class="mt-2 text-3xl font-bold tracking-tight text-balance">Turn your skill into steady, guaranteed income</h2>
        <ul class="mt-6 space-y-3 text-sm text-white/75">
          <li v-for="p in ['Get matched with clients near you', 'Know the money is there before you start', 'Withdraw to any Nigerian bank', 'Build a verified profile with real reviews']" :key="p" class="flex items-center gap-2.5">
            <CheckCircle2 class="size-5 shrink-0 text-mint-500" /> {{ p }}
          </li>
        </ul>
        <div class="mt-8 flex flex-wrap gap-3">
          <AppButton to="/register" class="!bg-sun-400 !text-ink hover:!bg-sun-400/90">Join as an artisan</AppButton>
          <AppButton to="/jobs" variant="ghost" class="!text-white hover:!bg-white/10">Browse jobs</AppButton>
        </div>
      </div>
      <div class="relative grid grid-cols-2 gap-3">
        <div v-for="a in ARTISANS.slice(0, 4)" :key="a.id" class="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
          <UserAvatar :name="a.name" size="md" :verified="a.verified" />
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold">{{ a.name.split(' ')[0] }}</p>
            <p class="truncate text-xs text-white/60">{{ a.title }}</p>
            <p class="mt-0.5 text-xs font-semibold text-mint-500 tabular">{{ a.jobsDone }} jobs completed</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
