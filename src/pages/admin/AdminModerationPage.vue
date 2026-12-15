<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Bot, Flag, MessagesSquare, ExternalLink, Send, ShieldCheck, Ban, Trash2, TriangleAlert, Check, CheckCircle2 } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { timeAgo, dateTime } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import UserCell from '@/components/admin/UserCell.vue'
import ReasonModal from '@/components/admin/ReasonModal.vue'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

const status = ref('open')
const kind = ref('all')
const KINDS = { all: 'All', chat: 'Chats', listing: 'Marketplace', job: 'Jobs', gig: 'Gigs' }
const tabs = computed(() => [
  { key: 'open', label: 'To review', count: admin.openFlags.length },
  { key: 'resolved', label: 'Resolved', count: admin.flags.length - admin.openFlags.length },
])
const SEV = { high: 0, medium: 1, low: 2 }
const list = computed(() => admin.flags
  .filter((f) => f.status === status.value && (kind.value === 'all' || f.kind === kind.value))
  .sort((a, b) => SEV[a.severity] - SEV[b.severity] || new Date(b.at) - new Date(a.at)))

const selectedId = computed(() => route.query.id)
const f = computed(() => admin.flags.find((x) => x.id === selectedId.value))
watch(f, (x) => { if (x) status.value = x.status }, { immediate: true })
watch(list, (l) => { if (!selectedId.value && l.length && window.matchMedia('(min-width: 1024px)').matches) router.replace({ query: { id: l[0].id } }) }, { immediate: true })
const select = (id) => router.replace({ query: { id } })

const subject = computed(() => f.value && admin.userById(f.value.subjectId))
const reporter = computed(() => f.value?.reporterId && admin.userById(f.value.reporterId))
const priorFlags = computed(() => f.value ? admin.flags.filter((x) => x.subjectId === f.value.subjectId && x.id !== f.value.id).length : 0)
const nameOf = (id) => (id === 'admin' ? 'AllMyNeeds Trust & Safety' : admin.userById(id)?.name ?? 'Unknown')

// ---- join conversation ----
const draft = ref('')
const sending = ref(false)
const templates = [
  'Hi both, a reminder that paying through AllMyNeeds keeps your money protected by escrow. Payments made outside the app can’t be refunded.',
  'Please keep contact on AllMyNeeds until the booking is confirmed. Sharing phone numbers early is how most scams start.',
]
async function send() {
  if (!draft.value.trim()) return
  sending.value = true
  await admin.sendModeratorMessage(f.value.id, draft.value.trim())
  draft.value = ''
  sending.value = false
}

// ---- decisions ----
const ACTIONS = {
  dismiss: { title: 'Dismiss this flag?', label: 'Dismiss', desc: 'No action is taken. Use this when the flag was a false alarm.', danger: false, require: false },
  warn: { title: 'Send a warning', label: 'Send warning', desc: 'The user gets an in-app and email warning that quotes the policy they broke.', danger: false, require: true, presets: ['Off-platform payment', 'Sharing contact details', 'Rude to other users', 'Misleading listing'] },
  remove: { title: 'Remove this content?', label: 'Remove content', desc: 'The listing is taken down and the poster is told why.', danger: true, require: true, presets: ['Scam', 'Prohibited item', 'Misleading price', 'Upfront fee requested'] },
  suspend: { title: 'Suspend this account?', label: 'Suspend user', desc: 'They lose access immediately. Open escrow stays frozen until reviewed.', danger: true, require: true, presets: ['Repeated off-platform payments', 'Fraud', 'Harassment'] },
}
const pending = ref(null)
const act = ref(ACTIONS.dismiss) // last chosen action; kept while the modal animates out
watch(pending, (p) => { if (p) act.value = ACTIONS[p] })
const actionOpen = computed({ get: () => !!pending.value, set: (v) => { if (!v) pending.value = null } })
async function decide(reason) {
  await admin.resolveFlag(f.value.id, pending.value, reason)
  const next = admin.openFlags[0]
  router.replace({ query: next ? { id: next.id } : {} })
}
</script>

<template>
  <div>
    <DashTitle title="Moderation" subtitle="Auto-detected risks and reports from users. Highest severity first." />

    <div class="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section class="card self-start overflow-hidden" :class="f && 'hidden lg:block'">
        <div class="space-y-2 border-b border-line p-3">
          <SegTabs v-model="status" :tabs="tabs" />
          <div class="flex flex-wrap gap-1.5">
            <button v-for="(l, k) in KINDS" :key="k" class="chip !py-1 !text-xs" :class="kind === k && 'chip-active'" @click="kind = k">{{ l }}</button>
          </div>
        </div>
        <ul class="divide-y divide-line">
          <li v-for="x in list" :key="x.id">
            <button class="flex w-full gap-3 px-4 py-3 text-left transition hover:bg-canvas" :class="x.id === selectedId && 'bg-brand-50/60'" @click="select(x.id)">
              <span class="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg" :class="x.source === 'auto' ? 'bg-violet-50 text-violet-600' : 'bg-amber-50 text-amber-600'">
                <Bot v-if="x.source === 'auto'" class="size-4" /><Flag v-else class="size-4" />
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2"><p class="truncate text-sm font-medium">{{ x.reason }}</p><StatusBadge set="admin" :status="x.severity" class="!px-2 !py-0.5 !text-[10px]" /></div>
                <p class="truncate text-xs text-muted">{{ x.title }}</p>
                <p class="mt-0.5 truncate text-xs text-ink-soft">“{{ x.excerpt }}”</p>
                <p class="mt-0.5 text-[11px] text-muted">{{ KINDS[x.kind].replace(/s$/, '') }} · {{ timeAgo(x.at) }}</p>
              </div>
            </button>
          </li>
          <li v-if="!list.length" class="px-5 py-12 text-center"><CheckCircle2 class="mx-auto size-8 text-mint-500" /><p class="mt-2 text-sm font-medium">Nothing to review</p></li>
        </ul>
      </section>

      <section v-if="f" class="min-w-0 space-y-4">
        <button class="inline-flex items-center gap-1.5 text-sm text-ink-soft lg:hidden" @click="router.replace({ query: {} })"><ArrowLeft class="size-4" /> All flags</button>

        <div class="card p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs text-muted">{{ f.id }} · {{ f.source === 'auto' ? 'Detected automatically' : `Reported by ${reporter?.name}` }} · {{ dateTime(f.at) }}</p>
              <h2 class="mt-1 text-lg font-bold">{{ f.reason }}</h2>
              <p class="text-sm text-ink-soft">{{ f.title }}</p>
            </div>
            <div class="flex gap-2"><StatusBadge set="admin" :status="f.severity" /><StatusBadge set="admin" :status="f.status" /></div>
          </div>
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-canvas p-3">
            <UserCell :user="subject" :sub="`${subject.role === 'artisan' ? 'Artisan' : 'Client'} · ${priorFlags ? `${priorFlags} earlier flag${priorFlags > 1 ? 's' : ''}` : 'no earlier flags'}`" />
            <StatusBadge set="admin" :status="subject.status" />
          </div>
        </div>

        <!-- Conversation -->
        <div v-if="f.thread" class="card overflow-hidden">
          <h3 class="flex items-center gap-2 border-b border-line px-5 py-3 text-sm font-semibold"><MessagesSquare class="size-4 text-muted" /> Conversation</h3>
          <div class="space-y-3 bg-canvas/60 p-5">
            <div v-for="(m, i) in f.thread" :key="i" class="flex gap-2.5" :class="m.from === 'admin' && 'justify-center'">
              <template v-if="m.from === 'admin'">
                <div class="max-w-[90%] rounded-2xl bg-brand-900 px-4 py-2.5 text-sm text-white">
                  <p class="flex items-center gap-1.5 text-xs text-brand-300"><ShieldCheck class="size-3.5" /> AllMyNeeds Trust & Safety · {{ timeAgo(m.at) }}</p>
                  <p class="mt-1">{{ m.text }}</p>
                </div>
              </template>
              <template v-else>
                <UserAvatar :name="nameOf(m.from)" size="sm" />
                <div class="max-w-[85%]">
                  <p class="text-xs text-muted">{{ nameOf(m.from) }} · {{ new Date(m.at).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' }) }}</p>
                  <p class="mt-0.5 inline-block rounded-2xl rounded-tl-sm px-3.5 py-2 text-sm" :class="m.flagged ? 'bg-rose-50 ring-1 ring-rose-200' : 'bg-white ring-1 ring-line'">
                    <TriangleAlert v-if="m.flagged" class="mr-1 inline size-3.5 text-rose-500" />{{ m.text }}
                  </p>
                </div>
              </template>
            </div>
          </div>
          <form v-if="f.status === 'open'" class="border-t border-line p-4" @submit.prevent="send">
            <div class="mb-2 flex flex-wrap gap-1.5">
              <button v-for="t in templates" :key="t" type="button" class="chip !py-1 !text-xs" @click="draft = t">{{ t.slice(0, 42) }}…</button>
            </div>
            <div class="flex gap-2">
              <input v-model="draft" class="input flex-1" placeholder="Message both people as Trust & Safety…" aria-label="Moderator message" />
              <AppButton type="submit" :disabled="!draft.trim() || sending" aria-label="Send"><Send class="size-4" /></AppButton>
            </div>
            <p class="mt-1.5 text-xs text-muted">Both people see this in their chat, marked as coming from AllMyNeeds.</p>
          </form>
        </div>

        <div v-else class="card p-5">
          <h3 class="text-sm font-semibold">Reported content</h3>
          <blockquote class="mt-2 rounded-xl bg-canvas px-4 py-3 text-sm text-ink-soft">“{{ f.excerpt }}”</blockquote>
          <RouterLink v-if="f.targetTo" :to="f.targetTo" target="_blank" class="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">View it on the site <ExternalLink class="size-3.5" /></RouterLink>
        </div>

        <div v-if="f.status === 'open'" class="card flex flex-wrap items-center justify-end gap-2 p-4">
          <AppButton variant="ghost" size="sm" @click="pending = 'dismiss'"><Check class="size-4" /> Dismiss</AppButton>
          <AppButton variant="secondary" size="sm" @click="pending = 'warn'"><TriangleAlert class="size-4" /> Warn</AppButton>
          <AppButton v-if="f.kind !== 'chat'" variant="secondary" size="sm" @click="pending = 'remove'"><Trash2 class="size-4" /> Remove content</AppButton>
          <button v-if="subject.status !== 'suspended'" class="inline-flex h-9 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" @click="pending = 'suspend'"><Ban class="size-4" /> Suspend {{ subject.name.split(' ')[0] }}</button>
        </div>
        <div v-else class="card p-5 text-sm">
          <p><b>{{ f.resolution }}</b> by {{ f.resolvedBy }}</p>
          <p v-if="f.note" class="mt-1 text-ink-soft">“{{ f.note }}”</p>
        </div>
      </section>

      <section v-else class="card hidden place-items-center p-16 text-center lg:grid">
        <div><ShieldCheck class="mx-auto size-10 text-muted" /><p class="mt-2 font-medium">Pick a flag to review</p></div>
      </section>
    </div>

    <ReasonModal v-model="actionOpen" :title="act.title" :confirm-label="act.label" :danger="act.danger"
      :description="act.desc" :require-reason="act.require" :presets="act.presets ?? []" :action="decide" />
  </div>
</template>
