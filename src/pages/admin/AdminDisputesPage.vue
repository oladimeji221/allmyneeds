<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Paperclip, Lock, Scale, CheckCircle2, Gavel } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { naira, timeAgo, dateTime } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import UserCell from '@/components/admin/UserCell.vue'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

const tab = ref('open')
const tabs = computed(() => [
  { key: 'open', label: 'Open', count: admin.openDisputes.length },
  { key: 'resolved', label: 'Resolved', count: admin.disputes.length - admin.openDisputes.length },
])
const list = computed(() => admin.disputes.filter((d) => d.status === tab.value).sort((a, b) => new Date(a.openedAt) - new Date(b.openedAt)))
const selectedId = computed(() => route.query.id)
const d = computed(() => admin.disputes.find((x) => x.id === selectedId.value))
watch(d, (x) => { if (x) tab.value = x.status }, { immediate: true })
watch(list, (l) => { if (!selectedId.value && l.length && window.matchMedia('(min-width: 1024px)').matches) router.replace({ query: { id: l[0].id } }) }, { immediate: true })

const client = computed(() => d.value && admin.userById(d.value.clientId))
const artisan = computed(() => d.value && admin.userById(d.value.artisanId))
const ageHours = (iso) => Math.round((Date.now() - new Date(iso)) / 3_600_000)

// ---- resolution ----
const OUTCOMES = [
  { key: 'release', label: 'Release to artisan', hint: 'The work was done as agreed.' },
  { key: 'refund', label: 'Refund the client', hint: 'The work wasn’t done, or was unacceptable.' },
  { key: 'split', label: 'Split the payment', hint: 'Part of the work was done.' },
]
const form = ref({ outcome: 'split', artisanShare: 50, note: '' })
watch(selectedId, () => { form.value = { outcome: 'split', artisanShare: 50, note: '' }; error.value = '' })
const share = computed(() => (form.value.outcome === 'release' ? 100 : form.value.outcome === 'refund' ? 0 : form.value.artisanShare))
const breakdown = computed(() => {
  if (!d.value) return null
  const toArtisanGross = Math.round(d.value.amount * share.value / 100)
  const fee = Math.round(toArtisanGross * admin.settings.serviceFee / 100)
  return { toClient: d.value.amount - toArtisanGross, toArtisan: toArtisanGross - fee, fee }
})
const busy = ref(false)
const error = ref('')
async function resolve() {
  if (form.value.note.trim().length < 10) { error.value = 'Write a short explanation. Both parties will see it.'; return }
  busy.value = true
  await admin.resolveDispute(d.value.id, { ...form.value, note: form.value.note.trim() })
  busy.value = false
  const next = admin.openDisputes[0]
  router.replace({ query: next ? { id: next.id } : {} })
}
const outcomeText = (r) => r.outcome === 'release' ? 'Released to artisan' : r.outcome === 'refund' ? 'Refunded to client' : `Split ${r.artisanShare}% artisan / ${100 - r.artisanShare}% client`
</script>

<template>
  <div>
    <DashTitle title="Escrow disputes" subtitle="Money stays frozen in escrow until you decide. Aim to resolve within 72 hours." />

    <div class="grid gap-6 lg:grid-cols-[340px_1fr]">
      <section class="card self-start overflow-hidden" :class="d && 'hidden lg:block'">
        <div class="border-b border-line p-3"><SegTabs v-model="tab" :tabs="tabs" /></div>
        <ul class="divide-y divide-line">
          <li v-for="x in list" :key="x.id">
            <button class="w-full px-4 py-3 text-left transition hover:bg-canvas" :class="x.id === selectedId && 'bg-brand-50/60'" @click="router.replace({ query: { id: x.id } })">
              <div class="flex items-center justify-between gap-2">
                <p class="truncate text-sm font-medium">{{ x.service }}</p>
                <p class="text-sm font-semibold tabular">{{ naira(x.amount) }}</p>
              </div>
              <p class="mt-0.5 truncate text-xs text-muted">{{ admin.userById(x.clientId).name }} vs {{ admin.userById(x.artisanId).name }}</p>
              <p class="mt-1 flex items-center gap-2 text-xs">
                <span class="rounded-md bg-canvas px-1.5 py-0.5 text-ink-soft">{{ x.reason }}</span>
                <span v-if="x.status === 'open'" :class="ageHours(x.openedAt) > 72 ? 'font-semibold text-rose-600' : 'text-muted'">{{ ageHours(x.openedAt) > 72 ? 'Overdue · ' : '' }}{{ timeAgo(x.openedAt) }}</span>
              </p>
            </button>
          </li>
          <li v-if="!list.length" class="px-5 py-12 text-center"><CheckCircle2 class="mx-auto size-8 text-mint-500" /><p class="mt-2 text-sm font-medium">{{ tab === 'open' ? 'No open disputes' : 'None resolved yet' }}</p></li>
        </ul>
      </section>

      <section v-if="d" class="min-w-0 space-y-4">
        <button class="inline-flex items-center gap-1.5 text-sm text-ink-soft lg:hidden" @click="router.replace({ query: {} })"><ArrowLeft class="size-4" /> All disputes</button>

        <div class="card p-5">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-xs text-muted">{{ d.id }} · booking {{ d.bookingId }} · opened {{ dateTime(d.openedAt) }}</p>
              <h2 class="mt-1 text-lg font-bold">{{ d.service }}: {{ d.reason.toLowerCase() }}</h2>
            </div>
            <StatusBadge set="admin" :status="d.status" />
          </div>
          <div class="mt-4 grid gap-3 sm:grid-cols-3">
            <div class="rounded-xl bg-canvas p-3"><p class="text-xs text-muted">Client</p><UserCell class="mt-1" :user="client" :sub="client.phone" /></div>
            <div class="rounded-xl bg-canvas p-3"><p class="text-xs text-muted">Artisan</p><UserCell class="mt-1" :user="artisan" :sub="`${artisan.rating ?? '—'}★ · ${artisan.jobsDone ?? 0} jobs`" /></div>
            <div class="rounded-xl bg-canvas p-3"><p class="flex items-center gap-1 text-xs text-muted"><Lock class="size-3" /> In escrow</p><p class="mt-1 text-xl font-bold tabular">{{ naira(d.amount) }}</p><RouterLink :to="{ path: '/admin/transactions', query: { q: d.paymentId, days: 'all' } }" class="text-xs text-brand-700 hover:underline">{{ d.paymentId }}</RouterLink></div>
          </div>
        </div>

        <div v-if="d.statements.length" class="card p-5">
          <h3 class="font-semibold">What each side says</h3>
          <div class="mt-4 space-y-4">
            <div v-for="s in d.statements" :key="s.from" class="flex gap-3" :class="s.from === 'artisan' && 'flex-row-reverse text-right'">
              <UserAvatar :name="(s.from === 'client' ? client : artisan).name" size="sm" />
              <div class="max-w-[85%]">
                <p class="text-xs text-muted">{{ (s.from === 'client' ? client : artisan).name }} · {{ s.from }} · {{ timeAgo(s.at) }}</p>
                <p class="mt-1 inline-block rounded-2xl px-4 py-2.5 text-left text-sm" :class="s.from === 'client' ? 'rounded-tl-sm bg-canvas' : 'rounded-tr-sm bg-brand-50'">{{ s.text }}</p>
              </div>
            </div>
          </div>
          <div v-if="d.evidence.length" class="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            <span v-for="f in d.evidence" :key="f" class="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-3 py-1.5 text-xs text-ink-soft"><Paperclip class="size-3.5" /> {{ f }}</span>
          </div>
        </div>

        <!-- Decision -->
        <form v-if="d.status === 'open'" class="card p-5" @submit.prevent="resolve">
          <h3 class="flex items-center gap-2 font-semibold"><Gavel class="size-4 text-muted" /> Decision</h3>
          <div class="mt-3 grid gap-2 sm:grid-cols-3">
            <label v-for="o in OUTCOMES" :key="o.key" class="cursor-pointer rounded-xl p-3 ring-1 transition" :class="form.outcome === o.key ? 'bg-brand-50 ring-brand-400' : 'ring-line hover:ring-brand-200'">
              <input v-model="form.outcome" type="radio" :value="o.key" class="sr-only" />
              <p class="text-sm font-semibold">{{ o.label }}</p><p class="mt-0.5 text-xs text-muted">{{ o.hint }}</p>
            </label>
          </div>
          <div v-if="form.outcome === 'split'" class="mt-4">
            <label for="split" class="flex justify-between text-sm"><span>Artisan gets <b class="tabular">{{ form.artisanShare }}%</b></span><span class="text-muted">Client gets <b class="tabular">{{ 100 - form.artisanShare }}%</b></span></label>
            <input id="split" v-model.number="form.artisanShare" type="range" min="5" max="95" step="5" class="mt-2 w-full accent-brand-600" />
          </div>
          <dl class="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-canvas p-3 text-center text-sm">
            <div><dt class="text-xs text-muted">Back to client</dt><dd class="font-semibold tabular">{{ naira(breakdown.toClient) }}</dd></div>
            <div><dt class="text-xs text-muted">To artisan</dt><dd class="font-semibold tabular">{{ naira(breakdown.toArtisan) }}</dd></div>
            <div><dt class="text-xs text-muted">Service fee</dt><dd class="font-semibold tabular">{{ naira(breakdown.fee) }}</dd></div>
          </dl>
          <label class="label mt-4" for="note">Explanation for both parties</label>
          <textarea id="note" v-model="form.note" rows="3" class="input resize-none" placeholder="What you looked at and why you decided this way." />
          <p v-if="error" class="mt-2 text-sm text-rose-600" role="alert">{{ error }}</p>
          <div class="mt-4 flex justify-end"><AppButton type="submit" :disabled="busy"><Scale class="size-4" /> {{ busy ? 'Moving funds…' : 'Resolve dispute' }}</AppButton></div>
        </form>
        <div v-else class="card p-5">
          <h3 class="font-semibold">Outcome</h3>
          <p class="mt-2 text-sm"><b>{{ outcomeText(d.resolution) }}</b></p>
          <p class="mt-1 text-sm text-ink-soft">“{{ d.resolution.note }}”</p>
          <p class="mt-2 text-xs text-muted">{{ d.resolution.by }} · {{ dateTime(d.resolution.at) }}</p>
        </div>
      </section>

      <section v-else class="card hidden place-items-center p-16 text-center lg:grid">
        <div><Scale class="mx-auto size-10 text-muted" /><p class="mt-2 font-medium">Pick a dispute to review</p></div>
      </section>
    </div>
  </div>
</template>
