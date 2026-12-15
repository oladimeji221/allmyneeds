<script setup>
import { ref, shallowRef, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Menu, X, Bell, ChevronDown, LogOut, Home, Settings, Plus, Search, Wallet } from 'lucide-vue-next'
import { LOGO } from '@/data/catalog'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import { useEarningsStore } from '@/stores/earnings'
import { cdn, naira, timeAgo } from '@/lib/format'
import { useAuthStore } from '@/stores/auth'
import { useWalletStore } from '@/stores/wallet'
import { useInboxStore } from '@/stores/inbox'
import { NAV } from './navigation'
import UserAvatar from '@/components/ui/UserAvatar.vue'

const auth = useAuthStore()
const wallet = useWalletStore()
const earnings = useEarningsStore()
const artisanJobs = useArtisanJobsStore()
const inbox = useInboxStore()
const route = useRoute()
const router = useRouter()

const sidebarOpen = ref(false)
const menuOpen = ref(false)
const bellOpen = ref(false)
watch(() => route.fullPath, () => { sidebarOpen.value = false; menuOpen.value = false; bellOpen.value = false })

const nav = computed(() => NAV[auth.role] ?? NAV.user)
const isArtisan = computed(() => auth.role === 'artisan')
const notes = computed(() => inbox.notifications)
const base = computed(() => ({ user: '/dashboard', artisan: '/artisan', admin: '/admin' })[auth.role])
// The admin store (and its data) is only downloaded for admins.
const admin = shallowRef(null)
watch(() => auth.role, async (r) => {
  if (r === 'admin' && !admin.value) admin.value = (await import('@/stores/admin')).useAdminStore()
}, { immediate: true })
const badges = computed(() => ({
  ...admin.value?.counts,
  messages: inbox.unreadMessages,
  notifications: inbox.unreadNotifications,
  requests: artisanJobs.requests.length,
}))
// Balance shown in the sidebar card and top bar: wallet for clients, withdrawable earnings for artisans.
const money = computed(() => (isArtisan.value
  ? { label: 'Available to withdraw', value: earnings.available, to: '/artisan/earnings', action: 'Withdraw', actionTo: '/artisan/earnings?withdraw=1' }
  : { label: 'Wallet balance', value: wallet.balance, to: '/dashboard/wallet', action: 'Fund wallet', actionTo: '/dashboard/wallet?fund=1' }))
const isActive = (item) => (item.exact ? route.path === item.to : route.path.startsWith(item.to))
function search(q) {
  q = q.trim()
  if (auth.role !== 'admin') return router.push({ name: 'artisans', query: { q } })
  // Transaction references look like AIR-261214-0042, WDR-…, ADJ-…
  if (/^(DEP|WDR|PMT|AIR|DAT|ELE|TVS|ADJ)-/i.test(q)) return router.push({ path: '/admin/transactions', query: { q: q.toUpperCase() } })
  router.push({ path: '/admin/users', query: { q } })
}
const roleLabel = { user: 'Client', artisan: 'Artisan', admin: 'Administrator' }

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <div class="min-h-dvh bg-canvas lg:grid lg:grid-cols-[260px_1fr]">
    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-line bg-white transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0 shadow-lift' : '-translate-x-full'"
    >
      <div class="flex h-16 shrink-0 items-center justify-between px-5">
        <RouterLink to="/" class="flex items-center gap-2">
          <img :src="cdn(LOGO, 200)" alt="" class="h-8" />
          <span class="text-base font-extrabold tracking-tight">AllMy<span class="text-brand-600">Needs</span></span>
        </RouterLink>
        <button class="grid size-9 place-items-center rounded-lg hover:bg-canvas lg:hidden" aria-label="Close menu" @click="sidebarOpen = false"><X class="size-5" /></button>
      </div>

      <nav class="flex-1 overflow-y-auto px-3 pb-4">
        <div v-for="(section, si) in nav" :key="si" class="mt-4 first:mt-1">
          <p v-if="section.title" class="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-muted uppercase">{{ section.title }}</p>
          <RouterLink v-for="item in section.items" :key="item.to" :to="item.to"
            class="group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition"
            :class="isActive(item) ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-canvas hover:text-ink'">
            <component :is="item.icon" class="size-[18px]" :class="isActive(item) ? 'text-brand-600' : 'text-muted group-hover:text-ink-soft'" />
            <span class="flex-1">{{ item.label }}</span>
            <span v-if="item.badge && badges[item.badge]" class="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">{{ badges[item.badge] }}</span>
          </RouterLink>
        </div>
      </nav>

      <div v-if="auth.role !== 'admin'" class="m-3 rounded-2xl bg-brand-900 p-4 text-white">
        <p class="text-xs text-brand-300">{{ money.label }}</p>
        <p class="mt-0.5 text-lg font-bold tabular">{{ naira(money.value) }}</p>
        <RouterLink :to="money.actionTo" class="mt-3 flex h-9 items-center justify-center gap-1.5 rounded-lg bg-white/10 text-xs font-semibold hover:bg-white/20"><Plus v-if="!isArtisan" class="size-3.5" /> {{ money.action }}</RouterLink>
      </div>
    </aside>
    <div v-if="sidebarOpen" class="fixed inset-0 z-40 bg-ink/40 lg:hidden" @click="sidebarOpen = false" />

    <!-- Main -->
    <div class="min-w-0">
      <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
        <button class="grid size-10 place-items-center rounded-xl hover:bg-canvas lg:hidden" aria-label="Open menu" @click="sidebarOpen = true"><Menu class="size-5" /></button>

        <label class="relative hidden max-w-sm flex-1 md:block">
          <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input type="search" :placeholder="auth.role === 'admin' ? 'Search users or a transaction ref…' : 'Search artisans, jobs…'" class="h-10 w-full rounded-xl bg-canvas pr-3 pl-9 text-sm outline-none focus:ring-2 focus:ring-brand-200"
            @keydown.enter="search($event.target.value)" />
        </label>

        <div class="ml-auto flex items-center gap-2">
          <RouterLink v-if="auth.role !== 'admin'" :to="money.to" class="hidden h-10 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold sm:flex">
            <Wallet class="size-4 text-brand-600" /><span class="tabular">{{ naira(money.value) }}</span>
          </RouterLink>

          <!-- Notifications -->
          <div class="relative">
            <button class="relative grid size-10 place-items-center rounded-xl hover:bg-canvas" aria-label="Notifications" @click="bellOpen = !bellOpen; menuOpen = false">
              <Bell class="size-5 text-ink-soft" />
              <span v-if="badges.notifications" class="absolute top-2 right-2 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            <Transition name="fade">
              <div v-if="bellOpen" class="card absolute right-0 mt-2 w-80 overflow-hidden shadow-lift">
                <div class="flex items-center justify-between border-b border-line px-4 py-3">
                  <p class="text-sm font-semibold">Notifications</p>
                  <span class="text-xs text-muted">{{ badges.notifications }} unread</span>
                </div>
                <RouterLink v-for="n in notes.slice(0, 4)" :key="n.id" :to="n.to" class="flex gap-3 px-4 py-3 hover:bg-canvas" @click="n.read = true">
                  <span class="mt-1.5 size-2 shrink-0 rounded-full" :class="n.read ? 'bg-transparent' : 'bg-brand-500'" />
                  <span class="min-w-0"><span class="block truncate text-sm font-medium">{{ n.title }}</span><span class="block text-xs text-muted">{{ timeAgo(n.at) }}</span></span>
                </RouterLink>
                <RouterLink :to="`${base}/notifications`" class="block border-t border-line py-2.5 text-center text-xs font-semibold text-brand-600 hover:bg-canvas">View all</RouterLink>
              </div>
            </Transition>
          </div>

          <!-- Account menu -->
          <div class="relative">
            <button class="flex items-center gap-2 rounded-xl py-1 pr-2 pl-1 hover:bg-canvas" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen; bellOpen = false">
              <UserAvatar :name="auth.user.name" size="sm" :verified="auth.user.verified" />
              <span class="hidden text-left sm:block">
                <span class="block text-sm leading-tight font-semibold">{{ auth.firstName }}</span>
                <span class="block text-[11px] leading-tight text-muted">{{ roleLabel[auth.role] }}</span>
              </span>
              <ChevronDown class="hidden size-4 text-muted sm:block" />
            </button>
            <Transition name="fade">
              <div v-if="menuOpen" class="card absolute right-0 mt-2 w-56 p-1.5 shadow-lift">
                <div class="px-3 py-2"><p class="truncate text-sm font-semibold">{{ auth.user.name }}</p><p class="truncate text-xs text-muted">{{ auth.user.email }}</p></div>
                <hr class="my-1 border-line" />
                <RouterLink to="/" class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-canvas"><Home class="size-4 text-muted" /> Back to site</RouterLink>
                <RouterLink :to="`${base}/settings`" class="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-canvas"><Settings class="size-4 text-muted" /> Settings</RouterLink>
                <button class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50" @click="logout"><LogOut class="size-4" /> Sign out</button>
              </div>
            </Transition>
          </div>
        </div>
      </header>

      <main class="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
        <div v-if="!auth.user.verified" class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span>Please verify your email to unlock payments and bookings.</span>
          <RouterLink to="/verify-email" class="font-semibold underline">Verify now</RouterLink>
        </div>
        <RouterView v-slot="{ Component, route: r }">
          <Transition name="fade" mode="out-in"><component :is="Component" :key="r.path" /></Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>
