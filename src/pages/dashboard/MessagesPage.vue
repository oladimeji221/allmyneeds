<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, Send, ArrowLeft, Paperclip, Phone, ShieldCheck, CalendarCheck } from 'lucide-vue-next'
import { BOOKINGS } from '@/data/account'
import { useArtisanJobsStore } from '@/stores/artisanJobs'
import { useAuthStore } from '@/stores/auth'
import { useInboxStore } from '@/stores/inbox'
import { timeAgo } from '@/lib/format'
import UserAvatar from '@/components/ui/UserAvatar.vue'

const route = useRoute()
const router = useRouter()

const auth = useAuthStore()
const isArtisan = auth.role === 'artisan'
const base = isArtisan ? '/artisan' : '/dashboard'

const inbox = useInboxStore()
const convos = computed(() => inbox.conversations)
const q = ref('')
const draft = ref('')
const thread = ref(null)

const activeId = computed(() => route.query.c)
const active = computed(() => convos.value.find((c) => c.id === activeId.value))
const list = computed(() => {
  const s = q.value.toLowerCase()
  return convos.value
    .filter((c) => !s || c.peer.name.toLowerCase().includes(s))
    .sort((a, b) => new Date(b.messages.at(-1).at) - new Date(a.messages.at(-1).at))
})
const booking = computed(() => active.value && (isArtisan ? useArtisanJobsStore().jobs : BOOKINGS).find((b) => b.id === active.value.bookingId))

const scrollDown = async () => { await nextTick(); thread.value?.scrollTo({ top: thread.value.scrollHeight, behavior: 'smooth' }) }
watch(active, (c) => { if (c) { c.unread = 0; scrollDown() } }, { immediate: true })

const open = (id) => router.replace({ query: { c: id } })
const time = (iso) => new Date(iso).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' })
const dayLabel = (iso) => {
  const d = new Date(iso).toDateString()
  if (d === new Date().toDateString()) return 'Today'
  if (d === new Date(Date.now() - 864e5).toDateString()) return 'Yesterday'
  return new Date(iso).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'short' })
}
const grouped = computed(() => {
  const out = []
  for (const m of active.value?.messages ?? []) {
    const label = dayLabel(m.at)
    if (out.at(-1)?.label !== label) out.push({ label, items: [] })
    out.at(-1).items.push(m)
  }
  return out
})

function send() {
  const text = draft.value.trim()
  if (!text || !active.value) return
  active.value.messages.push({ from: 'me', text, at: new Date().toISOString() })
  draft.value = ''
  scrollDown()
  // TODO(phase: API): POST /api/conversations/:id/messages (and subscribe via Laravel Echo)
}
</script>

<template>
  <div class="card -m-4 grid h-[calc(100dvh-4rem)] overflow-hidden rounded-none border-0 sm:m-0 sm:h-[calc(100dvh-8rem)] sm:rounded-2xl sm:border md:grid-cols-[320px_1fr] lg:h-[calc(100dvh-10rem)]">
    <!-- Conversation list -->
    <aside class="flex min-h-0 flex-col border-line md:border-r" :class="active && 'hidden md:flex'">
      <div class="border-b border-line p-4">
        <h1 class="text-lg font-bold">Messages</h1>
        <label class="relative mt-3 block">
          <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input v-model="q" type="search" placeholder="Search conversations" class="h-10 w-full rounded-xl bg-canvas pr-3 pl-9 text-sm outline-none focus:ring-2 focus:ring-brand-200" />
        </label>
      </div>
      <div class="flex-1 overflow-y-auto p-2">
        <button v-for="c in list" :key="c.id" class="flex w-full items-center gap-3 rounded-xl p-3 text-left transition" :class="activeId === c.id ? 'bg-brand-50' : 'hover:bg-canvas'" @click="open(c.id)">
          <span class="relative"><UserAvatar :name="c.peer.name" size="md" /><span v-if="c.online" class="absolute right-0 bottom-0 size-3 rounded-full bg-mint-500 ring-2 ring-white" /></span>
          <span class="min-w-0 flex-1">
            <span class="flex items-center justify-between gap-2">
              <span class="truncate text-sm font-semibold">{{ c.peer.name }}</span>
              <span class="shrink-0 text-[11px] text-muted">{{ timeAgo(c.messages.at(-1).at) }}</span>
            </span>
            <span class="flex items-center gap-2">
              <span class="flex-1 truncate text-xs" :class="c.unread ? 'font-medium text-ink' : 'text-muted'">{{ c.messages.at(-1).from === 'me' ? 'You: ' : '' }}{{ c.messages.at(-1).text }}</span>
              <span v-if="c.unread" class="grid size-5 shrink-0 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">{{ c.unread }}</span>
            </span>
          </span>
        </button>
      </div>
    </aside>

    <!-- Thread -->
    <section v-if="active" class="flex min-h-0 flex-col">
      <header class="flex items-center gap-3 border-b border-line px-4 py-3">
        <button class="grid size-9 place-items-center rounded-lg hover:bg-canvas md:hidden" aria-label="Back" @click="router.replace({ query: {} })"><ArrowLeft class="size-5" /></button>
        <UserAvatar :name="active.peer.name" size="sm" :verified="active.peer.verified" />
        <div class="min-w-0 flex-1">
          <component :is="active.peer.to ? 'RouterLink' : 'p'" :to="active.peer.to" class="block truncate text-sm font-semibold hover:text-brand-700">{{ active.peer.name }}</component>
          <p class="text-xs" :class="active.online ? 'text-mint-600' : 'text-muted'">{{ active.online ? 'Online' : active.peer.sub }}</p>
        </div>
        <a href="tel:+2348000000000" class="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-canvas" aria-label="Call"><Phone class="size-4" /></a>
      </header>

      <RouterLink v-if="booking" :to="`${base}/bookings/${booking.id}`" class="flex items-center gap-2 border-b border-line bg-canvas px-4 py-2 text-xs text-ink-soft hover:text-brand-700">
        <CalendarCheck class="size-4 text-brand-600" /> Booking {{ booking.id }} · {{ booking.service }}
      </RouterLink>

      <div ref="thread" class="flex-1 space-y-4 overflow-y-auto bg-canvas/50 px-4 py-5">
        <p class="mx-auto flex max-w-sm items-center gap-2 rounded-xl bg-white px-3 py-2 text-center text-[11px] text-muted shadow-sm">
          <ShieldCheck class="size-4 shrink-0 text-mint-500" /> Keep payments on AllMyNeeds so your money stays protected by escrow.
        </p>
        <div v-for="g in grouped" :key="g.label" class="space-y-2">
          <p class="text-center text-[11px] font-medium text-muted">{{ g.label }}</p>
          <div v-for="(m, i) in g.items" :key="i" class="flex" :class="m.from === 'me' ? 'justify-end' : 'justify-start'">
            <div class="max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-sm" :class="m.from === 'me' ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-white'">
              <p class="whitespace-pre-wrap">{{ m.text }}</p>
              <p class="mt-1 text-right text-[10px]" :class="m.from === 'me' ? 'text-brand-100' : 'text-muted'">{{ time(m.at) }}</p>
            </div>
          </div>
        </div>
      </div>

      <form class="flex items-end gap-2 border-t border-line p-3" @submit.prevent="send">
        <button type="button" class="grid size-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-canvas" aria-label="Attach file"><Paperclip class="size-5" /></button>
        <textarea v-model="draft" rows="1" placeholder="Type a message…" class="max-h-32 min-h-10 flex-1 resize-none rounded-xl bg-canvas px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-200" @keydown.enter.exact.prevent="send" />
        <button type="submit" class="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white disabled:opacity-40" :disabled="!draft.trim()" aria-label="Send"><Send class="size-4" /></button>
      </form>
    </section>

    <section v-else class="hidden flex-col items-center justify-center p-8 text-center md:flex">
      <span class="grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Send class="size-7" /></span>
      <p class="mt-4 font-semibold">Select a conversation</p>
      <p class="mt-1 text-sm text-muted">{{ isArtisan ? 'Agree scope, timing and price with clients.' : 'Chat with artisans about scope, timing and price.' }}</p>
    </section>
  </div>
</template>
