<script setup>
import { ref, computed } from 'vue'
import { Wallet, Lock, TrendingDown, CalendarCheck, Plus, Search, Smartphone, Wifi, Zap, Tv, ArrowRight, Briefcase, MessageCircle } from 'lucide-vue-next'
import { BOOKINGS, MY_JOBS } from '@/data/account'
import { useInboxStore } from '@/stores/inbox'
import { artisanById } from '@/data/catalog'
import { naira, timeAgo } from '@/lib/format'
import { useAuthStore } from '@/stores/auth'
import { useWalletStore } from '@/stores/wallet'
import StatCard from '@/components/dashboard/StatCard.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import TransactionRow from '@/components/dashboard/TransactionRow.vue'
import ReceiptModal from '@/components/dashboard/ReceiptModal.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'

const auth = useAuthStore()
const wallet = useWalletStore()

const greeting = (() => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
})()

const active = computed(() => BOOKINGS.filter((b) => ['pending', 'confirmed', 'in_progress'].includes(b.status)))
const inbox = useInboxStore()
const chats = computed(() => inbox.conversations.slice(0, 3).map((c) => ({ ...c, artisan: artisanById(c.artisanId), last: c.messages.at(-1) })))
const openJobs = MY_JOBS.filter((j) => j.status !== 'closed')

const quick = [
  { label: 'Find an artisan', to: '/artisans', icon: Search, tone: 'bg-brand-600 text-white' },
  { label: 'Post a job', to: '/dashboard/jobs/new', icon: Briefcase, tone: 'bg-ink text-white' },
  { label: 'Airtime', to: '/dashboard/bills/airtime', icon: Smartphone, tone: 'bg-amber-50 text-amber-600' },
  { label: 'Data', to: '/dashboard/bills/data', icon: Wifi, tone: 'bg-sky-50 text-sky-600' },
  { label: 'Electricity', to: '/dashboard/bills/electricity', icon: Zap, tone: 'bg-yellow-50 text-yellow-600' },
  { label: 'TV', to: '/dashboard/bills/tv', icon: Tv, tone: 'bg-violet-50 text-violet-600' },
]

const receipt = ref(null)
const receiptOpen = ref(false)
const openReceipt = (tx) => { receipt.value = tx; receiptOpen.value = true }
</script>

<template>
  <div>
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-sm text-ink-soft">{{ greeting }},</p>
        <h1 class="text-2xl font-bold tracking-tight">{{ auth.firstName }} 👋</h1>
      </div>
      <div class="flex gap-2">
        <AppButton to="/dashboard/wallet?fund=1" variant="secondary"><Plus class="size-4" /> Fund wallet</AppButton>
        <AppButton to="/artisans"><Search class="size-4" /> Hire an artisan</AppButton>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard label="Wallet balance" :value="naira(wallet.balance)" hint="Available to spend" :icon="Wallet" />
      <StatCard label="Held in escrow" :value="naira(wallet.escrow)" hint="Released when you approve work" :icon="Lock" tone="violet" />
      <StatCard label="Spent this month" :value="naira(wallet.spentThisMonth)" hint="Bills, bookings & purchases" :icon="TrendingDown" tone="amber" />
      <StatCard label="Active bookings" :value="active.length" :hint="`${BOOKINGS.filter((b) => b.status === 'completed').length} completed all time`" :icon="CalendarCheck" tone="mint" />
    </div>

    <!-- Quick actions -->
    <div class="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
      <RouterLink v-for="q in quick" :key="q.label" :to="q.to" class="card flex flex-col items-center gap-2 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-lift">
        <span class="grid size-11 place-items-center rounded-xl" :class="q.tone"><component :is="q.icon" class="size-5" /></span>
        <span class="text-xs font-semibold">{{ q.label }}</span>
      </RouterLink>
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
      <!-- Active bookings -->
      <section class="card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="font-semibold">Active bookings</h2>
          <RouterLink to="/dashboard/bookings" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">View all <ArrowRight class="size-4" /></RouterLink>
        </div>
        <div class="divide-y divide-line">
          <RouterLink v-for="b in active" :key="b.id" :to="`/dashboard/bookings/${b.id}`" class="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-canvas">
            <UserAvatar :name="artisanById(b.artisanId).name" size="md" :verified="artisanById(b.artisanId).verified" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold">{{ b.service }}</p>
              <p class="truncate text-xs text-muted">{{ artisanById(b.artisanId).name }} · {{ new Date(b.scheduled).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' }) }}</p>
            </div>
            <div class="hidden text-right sm:block">
              <p class="text-sm font-semibold tabular">{{ naira(b.amount) }}</p>
            </div>
            <StatusBadge :status="b.status" />
          </RouterLink>
        </div>
      </section>

      <!-- Messages -->
      <section class="card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="font-semibold">Recent messages</h2>
          <RouterLink to="/dashboard/messages" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">Inbox <ArrowRight class="size-4" /></RouterLink>
        </div>
        <RouterLink v-for="c in chats" :key="c.id" :to="`/dashboard/messages?c=${c.id}`" class="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-canvas">
          <span class="relative"><UserAvatar :name="c.artisan.name" size="md" /><span v-if="c.online" class="absolute right-0 bottom-0 size-3 rounded-full bg-mint-500 ring-2 ring-white" /></span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <p class="truncate text-sm font-semibold">{{ c.artisan.name }}</p>
              <span class="shrink-0 text-[11px] text-muted">{{ timeAgo(c.last.at) }}</span>
            </div>
            <p class="truncate text-xs" :class="c.unread ? 'font-medium text-ink' : 'text-muted'">{{ c.last.from === 'me' ? 'You: ' : '' }}{{ c.last.text }}</p>
          </div>
          <span v-if="c.unread" class="grid size-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">{{ c.unread }}</span>
        </RouterLink>
        <p v-if="!chats.length" class="flex items-center gap-2 py-6 text-sm text-muted"><MessageCircle class="size-4" /> No conversations yet.</p>
      </section>

      <!-- Transactions -->
      <section class="card p-5">
        <div class="mb-2 flex items-center justify-between">
          <h2 class="font-semibold">Recent transactions</h2>
          <RouterLink to="/dashboard/wallet" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">Wallet <ArrowRight class="size-4" /></RouterLink>
        </div>
        <TransactionRow v-for="t in wallet.transactions.slice(0, 5)" :key="t.id" :tx="t" class="-mx-2" @open="openReceipt" />
      </section>

      <!-- Jobs -->
      <section class="card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="font-semibold">Your job posts</h2>
          <RouterLink to="/dashboard/jobs/new" class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600"><Plus class="size-4" /> New</RouterLink>
        </div>
        <RouterLink v-for="j in openJobs" :key="j.id" :to="`/dashboard/jobs/${j.id}`" class="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3 hover:bg-canvas">
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold">{{ j.title }}</p>
            <p class="text-xs text-muted">Posted {{ timeAgo(j.posted).toLowerCase() }} · {{ j.views }} views</p>
          </div>
          <div class="flex items-center gap-3">
            <span class="text-right text-xs text-muted"><b class="block text-base text-ink tabular">{{ j.applicants.length }}</b>applicants</span>
          </div>
        </RouterLink>
      </section>
    </div>

    <ReceiptModal v-model="receiptOpen" :tx="receipt" />
  </div>
</template>
