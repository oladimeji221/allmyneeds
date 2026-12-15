import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { CONVERSATIONS, NOTIFICATIONS } from '@/data/account'
import { ARTISAN_CONVERSATIONS, ARTISAN_NOTIFICATIONS, CLIENTS } from '@/data/artisanAccount'
import { artisanById } from '@/data/catalog'
import { ADMIN_NOTIFICATIONS } from '@/data/adminNotifications'
import { useAuthStore } from './auth'

// Conversations and notifications for the signed-in role, shared by the sidebar badges,
// the bell dropdown and the Messages / Notifications pages so read state stays in sync.
// TODO(phase: API): load from /api/conversations and /api/notifications; mark-read via PATCH.

// Normalise the person on the other side of a conversation to one shape for both roles.
function peerOf(c) {
  if (c.clientId) {
    const cl = CLIENTS[c.clientId]
    return { name: cl.name, verified: cl.verified, to: null, sub: `Client · ${cl.city}` }
  }
  const a = artisanById(c.artisanId)
  return { name: a.name, verified: a.verified, to: `/artisans/${a.id}`, sub: `Usually responds ${a.responseTime}` }
}
const seedConvos = (list) => list.map((c) => ({ ...c, messages: c.messages.map((m) => ({ ...m })), peer: peerOf(c) }))
const seedNotes = (list) => list.map((n) => ({ ...n }))

export const useInboxStore = defineStore('inbox', () => {
  const auth = useAuthStore()
  const data = {
    user: { conversations: ref(seedConvos(CONVERSATIONS)), notifications: ref(seedNotes(NOTIFICATIONS)) },
    artisan: { conversations: ref(seedConvos(ARTISAN_CONVERSATIONS)), notifications: ref(seedNotes(ARTISAN_NOTIFICATIONS)) },
    admin: { conversations: ref([]), notifications: ref(seedNotes(ADMIN_NOTIFICATIONS)) },
  }
  const mine = computed(() => data[auth.role] ?? data.user)

  const conversations = computed(() => mine.value.conversations.value)
  const notifications = computed(() => mine.value.notifications.value)
  const unreadMessages = computed(() => conversations.value.reduce((n, c) => n + c.unread, 0))
  const unreadNotifications = computed(() => notifications.value.filter((n) => !n.read).length)

  const conversationForBooking = (bookingId) => conversations.value.find((c) => c.bookingId === bookingId)
  const markAllRead = () => notifications.value.forEach((n) => (n.read = true))

  return { conversations, notifications, unreadMessages, unreadNotifications, conversationForBooking, markAllRead }
})
