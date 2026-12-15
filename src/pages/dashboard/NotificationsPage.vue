<script setup>
import { ref, computed } from 'vue'
import { MessageCircle, CalendarCheck, Wallet, Briefcase, Bell, CheckCheck } from 'lucide-vue-next'
import { useInboxStore } from '@/stores/inbox'
import { timeAgo } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import AppButton from '@/components/ui/AppButton.vue'

const inbox = useInboxStore()
const items = computed(() => inbox.notifications)
const filter = ref('all')
const kinds = {
  message: { icon: MessageCircle, tone: 'bg-brand-50 text-brand-600', label: 'Messages' },
  booking: { icon: CalendarCheck, tone: 'bg-violet-50 text-violet-600', label: 'Bookings' },
  payment: { icon: Wallet, tone: 'bg-mint-50 text-mint-600', label: 'Payments' },
  job: { icon: Briefcase, tone: 'bg-amber-50 text-amber-600', label: 'Jobs' },
  system: { icon: Bell, tone: 'bg-canvas text-ink-soft', label: 'System' },
}
const list = computed(() => items.value.filter((n) => filter.value === 'all' || (filter.value === 'unread' ? !n.read : n.kind === filter.value)))
const unread = computed(() => inbox.unreadNotifications)
const markAll = inbox.markAllRead
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <DashTitle title="Notifications" :subtitle="unread ? `You have ${unread} unread` : 'You’re all caught up'">
      <AppButton variant="secondary" size="sm" :disabled="!unread" @click="markAll"><CheckCheck class="size-4" /> Mark all as read</AppButton>
    </DashTitle>

    <div class="mb-4 flex gap-2 overflow-x-auto">
      <button v-for="f in [['all', 'All'], ['unread', 'Unread'], ...Object.entries(kinds).map(([k, v]) => [k, v.label])]" :key="f[0]" class="chip shrink-0" :class="filter === f[0] && 'chip-active'" @click="filter = f[0]">{{ f[1] }}</button>
    </div>

    <div class="card divide-y divide-line">
      <RouterLink v-for="n in list" :key="n.id" :to="n.to" class="flex gap-4 p-4 transition hover:bg-canvas" :class="!n.read && 'bg-brand-50/40'" @click="n.read = true">
        <span class="grid size-10 shrink-0 place-items-center rounded-xl" :class="kinds[n.kind].tone"><component :is="kinds[n.kind].icon" class="size-[18px]" /></span>
        <div class="min-w-0 flex-1">
          <div class="flex items-start justify-between gap-3">
            <p class="text-sm" :class="n.read ? 'font-medium' : 'font-semibold'">{{ n.title }}</p>
            <span class="shrink-0 text-xs text-muted">{{ timeAgo(n.at) }}</span>
          </div>
          <p class="mt-0.5 text-sm text-ink-soft">{{ n.body }}</p>
        </div>
        <span v-if="!n.read" class="mt-2 size-2 shrink-0 rounded-full bg-brand-500" />
      </RouterLink>
      <p v-if="!list.length" class="py-14 text-center text-sm text-muted">Nothing here.</p>
    </div>
  </div>
</template>
