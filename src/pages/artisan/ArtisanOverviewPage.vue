<script setup>
import { ref, computed } from 'vue'
import { Banknote, Lock, Star, Eye, ArrowRight, Check, X, CalendarDays, MapPin, Plus, TrendingUp, CircleCheck, Circle } from 'lucide-vue-next'
import { CLIENTS, WEEKLY_EARNINGS, MY_GIGS, ARTISAN_ID } from '@/data/artisanAccount'
import { artisanById, JOBS } from '@/data/catalog'
import { naira, compact } from '@/lib/format'
import { useAuthStore } from '@/stores/auth'
import { useEarningsStore } from '@/stores/earnings'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import StatCard from '@/components/dashboard/StatCard.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'

const auth = useAuthStore()
const earnings = useEarningsStore()
const me = artisanById(ARTISAN_ID)
const available = ref(me.available)

const store = useArtisanJobsStore()
const requests = computed(() => store.requests)
const upcoming = computed(() => store.jobs
  .filter((j) => ['funded', 'in_progress', 'accepted'].includes(j.status))
  .sort((a, b) => new Date(a.scheduled) - new Date(b.scheduled)))
const profileViews = MY_GIGS.reduce((s, g) => s + g.stats.views, 0)

// Earnings chart: last 12 weeks
const max = Math.max(...WEEKLY_EARNINGS)
const thisWeek = WEEKLY_EARNINGS.at(-1)
const change = Math.round(((thisWeek - WEEKLY_EARNINGS.at(-2)) / WEEKLY_EARNINGS.at(-2)) * 100)
const total12 = WEEKLY_EARNINGS.reduce((a, b) => a + b, 0)
const hovered = ref(null)

const leads = JOBS.filter((j) => ['carpentry', 'construction', 'painting'].includes(j.category)).slice(0, 2)

// Profile strength checklist
const checklist = [
  { label: 'Verified ID', done: true },
  { label: 'Profile photo', done: true },
  { label: 'At least 2 active gigs', done: MY_GIGS.filter((g) => g.status === 'active').length >= 2 },
  { label: 'Portfolio photos (5+)', done: false, to: '/artisan/settings' },
  { label: 'Payout account', done: true },
]
const strength = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100)

const accept = (j) => store.transition(j.id, 'accepted', 'You accepted the request')
const decline = (j) => store.transition(j.id, 'declined', 'You declined the request')
const fmt = (iso) => new Date(iso).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
const time = (iso) => new Date(iso).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' })
</script>

<template>
  <div>
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-sm text-ink-soft">Welcome back,</p>
        <h1 class="text-2xl font-bold tracking-tight">{{ auth.firstName }}</h1>
      </div>
      <div class="flex items-center gap-3">
        <div class="card flex items-center gap-3 px-4 py-2.5">
          <span class="size-2 rounded-full" :class="available ? 'bg-mint-500' : 'bg-muted'" />
          <ToggleSwitch v-model="available" :label="available ? 'Available for work' : 'Not taking jobs'" />
        </div>
        <AppButton to="/artisan/gigs/new"><Plus class="size-4" /> New gig</AppButton>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard label="Available to withdraw" :value="naira(earnings.available)" hint="Ready for payout" :icon="Banknote" tone="mint" />
      <StatCard label="Pending in escrow" :value="naira(earnings.inEscrow)" hint="Paid out when clients approve" :icon="Lock" tone="violet" />
      <StatCard label="Rating" :value="`${me.rating} ★`" :hint="`${me.reviews} reviews · Top rated`" :icon="Star" tone="amber" />
      <StatCard label="Gig views (all time)" :value="compact(profileViews)" :hint="`${MY_GIGS.reduce((s, g) => s + g.stats.inquiries, 0)} enquiries`" :icon="Eye" />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <!-- Requests -->
      <section class="card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="flex items-center gap-2 font-semibold">New requests <span v-if="requests.length" class="grid size-5 place-items-center rounded-full bg-amber-400 text-[11px] font-bold text-amber-950">{{ requests.length }}</span></h2>
          <RouterLink to="/artisan/bookings" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">All bookings <ArrowRight class="size-4" /></RouterLink>
        </div>
        <TransitionGroup tag="div" name="fade" class="grid gap-3">
          <div v-for="j in requests" :key="j.id" class="rounded-2xl border border-line p-4">
            <div class="flex items-start gap-3">
              <UserAvatar :name="CLIENTS[j.clientId].name" size="md" :verified="CLIENTS[j.clientId].verified" />
              <div class="min-w-0 flex-1">
                <RouterLink :to="`/artisan/bookings/${j.id}`" class="font-semibold hover:text-brand-700">{{ j.service }}</RouterLink>
                <p class="text-sm text-ink-soft">{{ CLIENTS[j.clientId].name }} · {{ CLIENTS[j.clientId].jobs }} {{ CLIENTS[j.clientId].jobs === 1 ? 'job' : 'jobs' }} on AllMyNeeds</p>
                <p class="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                  <span class="inline-flex items-center gap-1"><CalendarDays class="size-3.5" />{{ fmt(j.scheduled) }}, {{ time(j.scheduled) }}</span>
                  <span class="inline-flex items-center gap-1"><MapPin class="size-3.5" />{{ j.address }}</span>
                </p>
              </div>
              <p class="text-lg font-bold tabular">{{ naira(j.amount) }}</p>
            </div>
            <p v-if="j.notes" class="mt-3 line-clamp-2 rounded-xl bg-canvas px-3 py-2 text-sm text-ink-soft">{{ j.notes }}</p>
            <div class="mt-3 flex flex-wrap gap-2">
              <AppButton size="sm" variant="success" @click="accept(j)"><Check class="size-4" /> Accept</AppButton>
              <AppButton size="sm" variant="secondary" @click="decline(j)"><X class="size-4" /> Decline</AppButton>
              <AppButton size="sm" variant="ghost" :to="`/artisan/bookings/${j.id}`">Details</AppButton>
            </div>
          </div>
          <p v-if="!requests.length" key="empty" class="rounded-2xl border border-dashed border-line py-8 text-center text-sm text-muted">No new requests. Keep your gigs fresh to get discovered.</p>
        </TransitionGroup>
      </section>

      <!-- Earnings chart -->
      <section class="card p-5">
        <div class="flex items-start justify-between">
          <div>
            <h2 class="font-semibold">Earnings</h2>
            <p class="text-xs text-muted">Last 12 weeks · {{ naira(total12) }}</p>
          </div>
          <span class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold" :class="change >= 0 ? 'bg-mint-50 text-mint-600' : 'bg-rose-50 text-rose-600'">
            <TrendingUp class="size-3.5" :class="change < 0 && 'rotate-180'" />{{ change >= 0 ? '+' : '' }}{{ change }}%
          </span>
        </div>
        <p class="mt-3 text-3xl font-bold tracking-tight tabular">{{ naira(hovered !== null ? WEEKLY_EARNINGS[hovered] : thisWeek) }}</p>
        <p class="text-xs text-muted">{{ hovered !== null ? `${11 - hovered} week${11 - hovered === 1 ? '' : 's'} ago` : 'This week' }}</p>
        <div class="mt-5 flex h-36 items-end gap-1.5" @mouseleave="hovered = null">
          <button v-for="(v, i) in WEEKLY_EARNINGS" :key="i" class="group relative flex h-full flex-1 items-end" :aria-label="`Week ${i + 1}: ${naira(v)}`" @mouseenter="hovered = i" @focus="hovered = i">
            <span class="w-full rounded-t-md transition-colors" :style="{ height: (v / max) * 100 + '%' }"
              :class="hovered === i || (hovered === null && i === 11) ? 'bg-brand-600' : 'bg-brand-200 group-hover:bg-brand-300'" />
          </button>
        </div>
        <AppButton to="/artisan/earnings" variant="secondary" block class="mt-5">View earnings &amp; withdraw</AppButton>
      </section>

      <!-- Upcoming -->
      <section class="card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="font-semibold">Upcoming schedule</h2>
          <RouterLink to="/artisan/bookings?tab=active" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">View all <ArrowRight class="size-4" /></RouterLink>
        </div>
        <ol class="space-y-3">
          <li v-for="j in upcoming" :key="j.id">
            <RouterLink :to="`/artisan/bookings/${j.id}`" class="flex items-center gap-4 rounded-xl p-2 hover:bg-canvas">
              <span class="grid w-14 shrink-0 rounded-xl bg-brand-50 py-1.5 text-center text-brand-700">
                <span class="text-[11px] font-semibold uppercase">{{ new Date(j.scheduled).toLocaleDateString('en-NG', { month: 'short' }) }}</span>
                <span class="text-xl leading-none font-bold">{{ new Date(j.scheduled).getDate() }}</span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-semibold">{{ j.service }}</span>
                <span class="block truncate text-xs text-muted">{{ CLIENTS[j.clientId].name }} · {{ time(j.scheduled) }}</span>
              </span>
              <StatusBadge :status="j.status" set="job" />
            </RouterLink>
          </li>
        </ol>
      </section>

      <!-- Profile strength -->
      <section class="card p-5">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold">Profile strength</h2>
          <span class="text-sm font-bold text-brand-700 tabular">{{ strength }}%</span>
        </div>
        <div class="mt-3 h-2 overflow-hidden rounded-full bg-canvas"><div class="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600" :style="{ width: strength + '%' }" /></div>
        <p class="mt-2 text-xs text-muted">Complete profiles get up to 3× more booking requests.</p>
        <ul class="mt-4 space-y-2.5">
          <li v-for="c in checklist" :key="c.label" class="flex items-center gap-2.5 text-sm">
            <CircleCheck v-if="c.done" class="size-5 text-mint-500" /><Circle v-else class="size-5 text-line" />
            <span :class="c.done ? 'text-ink-soft line-through decoration-line' : 'font-medium'">{{ c.label }}</span>
            <RouterLink v-if="!c.done && c.to" :to="c.to" class="ml-auto text-xs font-semibold text-brand-600">Add</RouterLink>
          </li>
        </ul>
      </section>
    </div>

    <section class="mt-6">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="font-semibold">Jobs that match your skills</h2>
        <RouterLink to="/artisan/jobs" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">All leads <ArrowRight class="size-4" /></RouterLink>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        <RouterLink v-for="j in leads" :key="j.id" :to="`/artisan/jobs?lead=${j.id}`" class="card flex items-center justify-between gap-4 p-4 hover:border-brand-200">
          <span class="min-w-0">
            <span class="block truncate font-semibold">{{ j.title }}</span>
            <span class="flex items-center gap-1 text-xs text-muted"><MapPin class="size-3.5" />{{ j.city }}, {{ j.state }} · {{ j.applicants }} quotes</span>
          </span>
          <span class="shrink-0 text-right text-sm font-bold tabular">{{ naira(j.salaryMax) }}<span class="block text-[11px] font-normal text-muted">max budget</span></span>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
