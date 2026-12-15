<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CheckCircle2, XCircle, IdCard, Camera, MapPin, FileCheck2, ArrowLeft, BadgeCheck, Inbox } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { timeAgo, dateTime } from '@/lib/format'
import { categoryName } from '@/data/admin'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import ReasonModal from '@/components/admin/ReasonModal.vue'

const admin = useAdminStore()
const route = useRoute()
const router = useRouter()

const tab = ref('pending')
const tabs = computed(() => [
  { key: 'pending', label: 'To review', count: admin.pendingVerifications.length },
  { key: 'done', label: 'Reviewed', count: admin.verifications.length - admin.pendingVerifications.length },
])
const list = computed(() => admin.verifications
  .filter((v) => (tab.value === 'pending' ? v.status === 'pending' : v.status !== 'pending'))
  .sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt))) // oldest first: first in, first out

const selectedId = computed(() => route.query.id)
const current = computed(() => admin.verifications.find((v) => v.id === selectedId.value))
const person = computed(() => current.value && admin.userById(current.value.userId))
const select = (id) => router.replace({ query: { id } })
// On wide screens, open the first item so the panel is never empty.
watch(list, (l) => { if (!selectedId.value && l.length && window.matchMedia('(min-width: 1024px)').matches) select(l[0].id) }, { immediate: true })

const allPassed = computed(() => current.value?.checks.every((c) => c.ok))
const approving = ref(false)
const rejectOpen = ref(false)
async function approve() {
  approving.value = true
  await admin.reviewVerification(current.value.id, true)
  approving.value = false
  next()
}
async function reject(reason) {
  await admin.reviewVerification(current.value.id, false, reason)
  next()
}
// Move to the next item in the queue after a decision.
function next() {
  const n = admin.pendingVerifications[0]
  n ? select(n.id) : router.replace({ query: {} })
}
</script>

<template>
  <div>
    <DashTitle title="Artisan verification" subtitle="Check ID documents before artisans get the verified badge and can take paid jobs." />

    <div class="grid gap-6 lg:grid-cols-[340px_1fr]">
      <section class="card self-start overflow-hidden" :class="current && 'hidden lg:block'">
        <div class="border-b border-line p-3"><SegTabs v-model="tab" :tabs="tabs" /></div>
        <ul class="divide-y divide-line">
          <li v-for="v in list" :key="v.id">
            <button class="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-canvas" :class="v.id === selectedId && 'bg-brand-50/60'" @click="select(v.id)">
              <UserAvatar :name="admin.userById(v.userId).name" size="sm" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium">{{ admin.userById(v.userId).name }}</p>
                <p class="truncate text-xs text-muted">{{ categoryName(v.category) }} · {{ v.idType }}</p>
              </div>
              <div class="text-right">
                <p class="text-xs text-muted">{{ timeAgo(v.submittedAt) }}</p>
                <StatusBadge v-if="v.status !== 'pending'" set="admin" :status="v.status" class="mt-1 !px-2 !py-0.5 !text-[10px]" />
                <span v-else-if="!v.checks.every((c) => c.ok)" class="mt-1 inline-block text-[11px] font-semibold text-amber-700">Check failed</span>
              </div>
            </button>
          </li>
          <li v-if="!list.length" class="px-5 py-12 text-center">
            <Inbox class="mx-auto size-8 text-muted" />
            <p class="mt-2 text-sm font-medium">{{ tab === 'pending' ? 'Queue is empty' : 'Nothing reviewed yet' }}</p>
            <p class="text-xs text-muted">{{ tab === 'pending' ? 'New submissions will show up here.' : 'Decisions you make will show here.' }}</p>
          </li>
        </ul>
      </section>

      <section v-if="current && person" class="space-y-4">
        <button class="inline-flex items-center gap-1.5 text-sm text-ink-soft lg:hidden" @click="router.replace({ query: {} })"><ArrowLeft class="size-4" /> Queue</button>

        <div class="card p-5">
          <div class="flex flex-wrap items-center gap-4">
            <UserAvatar :name="person.name" size="md" />
            <div class="min-w-0 flex-1">
              <RouterLink :to="`/admin/users/${person.id}`" class="font-semibold hover:text-brand-700">{{ person.name }}</RouterLink>
              <p class="text-sm text-muted">{{ categoryName(current.category) }} · {{ person.city }}, {{ person.state }} · submitted {{ dateTime(current.submittedAt) }}</p>
            </div>
            <StatusBadge set="admin" :status="current.status" />
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <!-- ID document (rendered from the extracted fields; the scan is served from private storage) -->
          <figure class="card p-5">
            <figcaption class="mb-3 flex items-center gap-2 text-sm font-medium"><IdCard class="size-4 text-muted" /> {{ current.idType }}</figcaption>
            <div class="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-700 to-emerald-900 p-4 text-white shadow-inner">
              <p class="text-[10px] font-semibold tracking-[0.2em] text-emerald-200 uppercase">Federal Republic of Nigeria</p>
              <div class="mt-3 flex gap-3">
                <span class="grid size-16 shrink-0 place-items-center rounded-lg bg-white/15 text-xl font-bold">{{ person.name.split(' ').map((p) => p[0]).join('') }}</span>
                <div class="min-w-0 text-xs leading-5">
                  <p class="text-emerald-200">Surname / Given names</p>
                  <p class="truncate font-semibold uppercase">{{ person.name.split(' ').reverse().join(', ') }}</p>
                  <p class="mt-1 text-emerald-200">Document no.</p>
                  <p class="font-mono font-semibold tracking-wider">{{ current.idNumber }}</p>
                </div>
              </div>
            </div>
            <p class="mt-2 text-xs text-muted">Document number masked. Full scan is visible to Super admin and Support only.</p>
          </figure>

          <figure class="card p-5">
            <figcaption class="mb-3 flex items-center gap-2 text-sm font-medium"><Camera class="size-4 text-muted" /> Live selfie</figcaption>
            <div class="grid aspect-[16/10] place-items-center rounded-xl bg-canvas">
              <UserAvatar :name="person.name" size="xl" />
            </div>
            <p class="mt-2 text-xs text-muted">Captured with a liveness check in the app.</p>
          </figure>
        </div>

        <div class="card divide-y divide-line">
          <div class="p-5">
            <h2 class="font-semibold">Automated checks</h2>
            <ul class="mt-3 space-y-2.5">
              <li v-for="c in current.checks" :key="c.label" class="flex items-center gap-3 text-sm">
                <CheckCircle2 v-if="c.ok" class="size-5 text-mint-500" /><XCircle v-else class="size-5 text-rose-500" />
                <span class="flex-1">{{ c.label }}</span>
                <span v-if="c.score" class="text-xs tabular" :class="c.ok ? 'text-muted' : 'font-semibold text-rose-600'">{{ c.score }}% match</span>
                <span v-else class="text-xs" :class="c.ok ? 'text-muted' : 'font-semibold text-rose-600'">{{ c.ok ? 'Passed' : 'Failed' }}</span>
              </li>
            </ul>
          </div>
          <div class="grid gap-4 p-5 sm:grid-cols-2">
            <div><p class="flex items-center gap-1.5 text-xs text-muted"><MapPin class="size-3.5" /> Address given</p><p class="mt-1 text-sm">{{ current.address }}</p></div>
            <div><p class="flex items-center gap-1.5 text-xs text-muted"><FileCheck2 class="size-3.5" /> Proof of skill</p><p class="mt-1 text-sm">{{ current.skillsProof.join(', ') }}</p></div>
          </div>

          <div v-if="current.status === 'pending'" class="flex flex-wrap items-center justify-between gap-3 p-5">
            <p class="text-sm" :class="allPassed ? 'text-mint-600' : 'text-amber-700'">{{ allPassed ? 'All checks passed.' : 'One or more checks failed. Look closely before approving.' }}</p>
            <div class="flex gap-2">
              <button class="inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50" @click="rejectOpen = true"><XCircle class="size-4" /> Reject</button>
              <AppButton variant="success" :disabled="approving" @click="approve"><BadgeCheck class="size-4" /> {{ approving ? 'Approving…' : 'Approve & verify' }}</AppButton>
            </div>
          </div>
          <div v-else class="p-5 text-sm text-ink-soft">
            {{ current.status === 'approved' ? 'Approved' : 'Rejected' }} by {{ current.reviewedBy }} · {{ dateTime(current.reviewedAt) }}<template v-if="current.note"> · “{{ current.note }}”</template>
          </div>
        </div>
      </section>

      <section v-else class="card hidden place-items-center p-16 text-center lg:grid">
        <div><BadgeCheck class="mx-auto size-10 text-mint-500" /><p class="mt-2 font-medium">Pick a submission to review</p></div>
      </section>
    </div>

    <ReasonModal v-model="rejectOpen" title="Reject verification" danger confirm-label="Reject"
      description="The artisan gets an email with your reason and can submit new documents."
      :presets="['Selfie does not match ID', 'Document is blurry', 'Document expired', 'Name does not match account', 'Unsupported document']"
      :action="reject" />
  </div>
</template>
