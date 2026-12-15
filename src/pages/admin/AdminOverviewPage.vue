<script setup>
import { computed } from 'vue'
import { TrendingUp, Landmark, Lock, Users, BadgeCheck, ArrowUpFromLine, Scale, Flag, ChevronRight, CheckCircle2, ArrowRight } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { useAuthStore } from '@/stores/auth'
import { naira, nairaShort, pctChange, timeAgo } from '@/lib/format'
import { TX_TYPES, describeTx } from '@/components/admin/txTypes'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatCard from '@/components/dashboard/StatCard.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import BarChart from '@/components/admin/BarChart.vue'
import UserCell from '@/components/admin/UserCell.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'

const admin = useAdminStore()
const auth = useAuthStore()

const cur = computed(() => admin.totals(30))
const prev = computed(() => admin.totals(30, 30))
const newThisWeek = computed(() => admin.users.filter((u) => Date.now() - new Date(u.joined) < 7 * 86_400_000).length)
const activeUsers = computed(() => admin.users.filter((u) => u.status === 'active').length)

const hour = new Date().getHours()
const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
const today = new Date().toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })

const queue = computed(() => [
  { key: 'verifications', label: 'Artisans to verify', icon: BadgeCheck, to: '/admin/verifications', count: admin.counts.verifications, hint: 'ID documents submitted' },
  { key: 'withdrawals', label: 'Withdrawals to approve', icon: ArrowUpFromLine, to: '/admin/withdrawals', count: admin.counts.withdrawals, hint: naira(admin.pendingWithdrawals.reduce((s, t) => s + t.amount, 0)) + ' waiting' },
  { key: 'disputes', label: 'Open disputes', icon: Scale, to: '/admin/disputes', count: admin.counts.disputes, hint: naira(admin.openDisputes.reduce((s, d) => s + d.amount, 0)) + ' frozen in escrow' },
  { key: 'flags', label: 'Flags to review', icon: Flag, to: '/admin/moderation', count: admin.counts.flags, hint: `${admin.openFlags.filter((f) => f.severity === 'high').length} high severity` },
])
const allClear = computed(() => queue.value.every((q) => !q.count))

const day = (d) => d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })
const chartRows = computed(() => admin.daily(30).map((r) => ({ label: day(r.date), gmv: r.gmv })))

// Where the money moves: one hue, length encodes volume.
const SOURCES = [['payment', 'Escrow bookings'], ['airtime', 'Airtime'], ['data', 'Data'], ['electricity', 'Electricity'], ['tv', 'TV']]
const mix = computed(() => {
  const by = cur.value.bySource
  const max = Math.max(...SOURCES.map(([k]) => by[k].volume))
  return SOURCES.map(([k, label]) => ({ k, label, ...by[k], share: by[k].volume / cur.value.gmv, w: (by[k].volume / max) * 100 }))
})

const recent = computed(() => admin.transactions.slice(0, 7))
const signups = computed(() => [...admin.users].sort((a, b) => new Date(b.joined) - new Date(a.joined)).slice(0, 5))
</script>

<template>
  <div>
    <DashTitle :title="`${greeting}, ${auth.firstName}`" :subtitle="`${today} · here’s how AllMyNeeds is doing.`" />

    <div class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard label="Transaction volume · 30d" :value="naira(cur.gmv)" :hint="`${pctChange(cur.gmv, prev.gmv)} vs previous 30 days`" :icon="TrendingUp" />
      <StatCard label="Platform revenue · 30d" :value="naira(cur.revenue)" :hint="`${pctChange(cur.revenue, prev.revenue)} vs previous 30 days`" :icon="Landmark" tone="mint" />
      <StatCard label="Held in escrow" :value="naira(admin.inEscrow)" :hint="`${admin.openDisputes.length} payments frozen by disputes`" :icon="Lock" tone="violet" />
      <StatCard label="Active users" :value="activeUsers.toLocaleString()" :hint="`${newThisWeek} joined this week`" :icon="Users" tone="amber" />
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
      <section class="card p-5">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 class="font-semibold">Daily transaction volume</h2>
            <p class="text-xs text-muted">Bookings and bill payments, last 30 days</p>
          </div>
          <RouterLink to="/admin/revenue" class="text-sm font-medium text-brand-700 hover:underline">Revenue report</RouterLink>
        </div>
        <BarChart class="mt-4" :rows="chartRows" :series="[{ key: 'gmv', label: 'Volume', color: '#127bbb' }]" :format="naira" :axis-format="nairaShort" caption="Daily transaction volume, last 30 days" />
      </section>

      <section class="card p-5">
        <h2 class="font-semibold">Needs attention</h2>
        <div v-if="allClear" class="mt-6 flex flex-col items-center py-6 text-center">
          <CheckCircle2 class="size-10 text-mint-500" />
          <p class="mt-2 font-medium">All clear</p>
          <p class="text-sm text-muted">Nothing is waiting on the team.</p>
        </div>
        <div v-else class="mt-3 -mx-2 space-y-1">
          <RouterLink v-for="q in queue" :key="q.key" :to="q.to" class="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-canvas">
            <span class="grid size-10 shrink-0 place-items-center rounded-xl" :class="q.count ? 'bg-amber-50 text-amber-600' : 'bg-canvas text-muted'"><component :is="q.icon" class="size-5" /></span>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium">{{ q.label }}</p>
              <p class="truncate text-xs text-muted">{{ q.count ? q.hint : 'Nothing waiting' }}</p>
            </div>
            <span class="text-lg font-bold tabular" :class="!q.count && 'text-muted'">{{ q.count }}</span>
            <ChevronRight class="size-4 text-muted" />
          </RouterLink>
        </div>
      </section>
    </div>

    <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
      <section class="card overflow-hidden">
        <div class="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 class="font-semibold">Latest transactions</h2>
          <RouterLink to="/admin/transactions" class="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">View all <ArrowRight class="size-4" /></RouterLink>
        </div>
        <ul class="divide-y divide-line">
          <li v-for="t in recent" :key="t.id">
            <RouterLink :to="{ path: '/admin/transactions', query: { q: t.id } }" class="flex items-center gap-3 px-5 py-3 hover:bg-canvas">
              <span class="grid size-9 shrink-0 place-items-center rounded-xl" :class="TX_TYPES[t.type].tone"><component :is="TX_TYPES[t.type].icon" class="size-4" /></span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium">{{ admin.userById(t.userId)?.name }} <span class="font-normal text-muted">· {{ TX_TYPES[t.type].label }}</span></p>
                <p class="truncate text-xs text-muted">{{ describeTx(t, admin.userById) }}</p>
              </div>
              <div class="text-right">
                <p class="text-sm font-semibold tabular">{{ naira(t.amount) }}</p>
                <StatusBadge set="admin" :status="t.status" class="mt-0.5 !px-2 !py-0.5 !text-[10px]" />
              </div>
            </RouterLink>
          </li>
        </ul>
      </section>

      <div class="space-y-6">
        <section class="card p-5">
          <h2 class="font-semibold">Where volume comes from</h2>
          <p class="text-xs text-muted">Last 30 days</p>
          <ul class="mt-4 space-y-3">
            <li v-for="m in mix" :key="m.k">
              <div class="flex items-baseline justify-between text-sm">
                <span>{{ m.label }}</span>
                <span class="tabular"><span class="font-semibold">{{ nairaShort(m.volume) }}</span> <span class="text-xs text-muted">{{ Math.round(m.share * 100) }}%</span></span>
              </div>
              <div class="mt-1.5 h-2 rounded-full bg-canvas"><div class="h-2 rounded-full bg-brand-500" :style="{ width: m.w + '%' }" /></div>
            </li>
          </ul>
        </section>

        <section class="card p-5">
          <div class="flex items-center justify-between">
            <h2 class="font-semibold">Newest members</h2>
            <RouterLink to="/admin/users?sort=joined" class="text-sm font-medium text-brand-700 hover:underline">All users</RouterLink>
          </div>
          <ul class="mt-3 space-y-3">
            <li v-for="u in signups" :key="u.id" class="flex items-center justify-between gap-3">
              <UserCell :user="u" :sub="`${u.role === 'artisan' ? 'Artisan' : 'Client'} · ${u.city}`" />
              <span class="shrink-0 text-xs text-muted">{{ timeAgo(u.joined) }}</span>
            </li>
          </ul>
        </section>

        <section class="card p-5">
          <div class="flex items-center justify-between">
            <h2 class="font-semibold">Team activity</h2>
            <RouterLink to="/admin/team?tab=audit" class="text-sm font-medium text-brand-700 hover:underline">Audit log</RouterLink>
          </div>
          <ul class="mt-3 space-y-3">
            <li v-for="a in admin.audit.slice(0, 4)" :key="a.id" class="flex gap-3">
              <UserAvatar :name="a.actor" size="sm" />
              <div class="min-w-0 text-sm">
                <p><span class="font-medium">{{ a.actor.split(' ')[0] }}</span> <span class="text-ink-soft">{{ a.action.toLowerCase() }}</span></p>
                <p class="truncate text-xs text-muted">{{ a.target }} · {{ timeAgo(a.at) }}</p>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>
