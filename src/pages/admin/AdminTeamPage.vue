<script setup>
import { ref, computed } from 'vue'
import { UserPlus, Check, Minus, ShieldCheck, ShieldOff, Trash2, Search, Download, MailCheck } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { useQueryFilters } from '@/lib/useQueryFilters'
import { ADMIN_ROLES, PERMISSIONS } from '@/data/admin'
import { timeAgo, dateTime } from '@/lib/format'
import { downloadCsv } from '@/lib/csv'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import ReasonModal from '@/components/admin/ReasonModal.vue'

const admin = useAdminStore()
const { filters } = useQueryFilters({ tab: 'members', q: '', actor: 'all' })
const tabs = computed(() => [
  { key: 'members', label: 'Members', count: admin.team.length },
  { key: 'roles', label: 'Roles & permissions' },
  { key: 'audit', label: 'Audit log', count: admin.audit.length },
])
// The signed-in admin is the team member flagged `you` (a Super admin in the demo).
const me = computed(() => admin.team.find((m) => m.you))
const canManage = computed(() => me.value?.role === 'super')

// ---- invite ----
const inviteOpen = ref(false)
const form = ref({ name: '', email: '', role: 'support' })
const busy = ref(false)
const error = ref('')
const sentTo = ref('')
const openInvite = () => { form.value = { name: '', email: '', role: 'support' }; error.value = ''; sentTo.value = ''; inviteOpen.value = true }
async function invite() {
  error.value = ''
  if (!form.value.name.trim()) return (error.value = 'Enter their name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) return (error.value = 'Enter a valid email address.')
  busy.value = true
  try { await admin.invite({ ...form.value, name: form.value.name.trim(), email: form.value.email.trim() }); sentTo.value = form.value.email } catch (e) { error.value = e.message } finally { busy.value = false }
}

const removing = ref(null)
const removeOpen = computed({ get: () => !!removing.value, set: (v) => { if (!v) removing.value = null } })

// ---- audit ----
const actors = computed(() => [...new Set(admin.audit.map((a) => a.actor))])
const audit = computed(() => {
  const q = filters.q.toLowerCase()
  return admin.audit.filter((a) => (filters.actor === 'all' || a.actor === filters.actor) && (!q || `${a.action} ${a.target}`.toLowerCase().includes(q)))
})
function exportAudit() {
  downloadCsv(`allmyneeds-audit-${new Date().toISOString().slice(0, 10)}.csv`, [['Time', (a) => a.at], ['Admin', (a) => a.actor], ['Action', (a) => a.action], ['Target', (a) => a.target]], audit.value)
}
</script>

<template>
  <div>
    <DashTitle title="Team & audit" subtitle="Who can access the admin panel, what they can do, and everything they’ve done.">
      <AppButton v-if="filters.tab === 'members' && canManage" size="sm" @click="openInvite"><UserPlus class="size-4" /> Invite teammate</AppButton>
      <AppButton v-if="filters.tab === 'audit'" variant="secondary" size="sm" @click="exportAudit"><Download class="size-4" /> Export</AppButton>
    </DashTitle>
    <SegTabs v-model="filters.tab" :tabs="tabs" class="mb-4" />

    <!-- Members -->
    <section v-if="filters.tab === 'members'" class="card divide-y divide-line">
      <div v-for="m in admin.team" :key="m.id" class="flex flex-wrap items-center gap-4 p-4 sm:px-5">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <UserAvatar :name="m.name" size="md" />
          <div class="min-w-0">
            <p class="truncate font-medium">{{ m.name }} <span v-if="m.you" class="text-xs font-normal text-muted">(you)</span></p>
            <p class="truncate text-sm text-muted">{{ m.email }}</p>
          </div>
        </div>
        <div class="flex items-center gap-1.5 text-xs" :class="m.twoFactor ? 'text-mint-600' : 'text-amber-700'">
          <component :is="m.twoFactor ? ShieldCheck : ShieldOff" class="size-4" /> {{ m.twoFactor ? '2FA on' : '2FA off' }}
        </div>
        <p class="w-28 text-xs text-muted">{{ m.status === 'invited' ? `Invited ${timeAgo(m.invitedAt).toLowerCase()}` : `Active ${timeAgo(m.lastActive).toLowerCase()}` }}</p>
        <select :value="m.role" class="input !h-9 !w-36 !text-sm" :disabled="m.you || !canManage" :aria-label="`Role for ${m.name}`" @change="admin.setRole(m.id, $event.target.value)">
          <option v-for="(r, k) in ADMIN_ROLES" :key="k" :value="k">{{ r.label }}</option>
        </select>
        <StatusBadge v-if="m.status === 'invited'" set="admin" status="invited" />
        <button v-if="!m.you && canManage" class="grid size-9 place-items-center rounded-lg text-muted hover:bg-rose-50 hover:text-rose-600" :aria-label="`Remove ${m.name}`" @click="removing = m"><Trash2 class="size-4" /></button>
        <span v-else class="size-9" />
      </div>
      <p class="p-4 text-xs text-muted sm:px-5">Only Super admins can invite people or change roles. Turning on 2FA is required before someone can approve withdrawals.</p>
    </section>

    <!-- Roles -->
    <section v-else-if="filters.tab === 'roles'" class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-line text-left">
              <th class="py-3 pl-5 text-xs font-medium text-muted">Permission</th>
              <th v-for="(r, k) in ADMIN_ROLES" :key="k" class="px-3 py-3 text-center font-semibold">{{ r.label }}<p class="text-[11px] font-normal text-muted">{{ admin.team.filter((m) => m.role === k).length }} people</p></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            <tr v-for="[p, label] in PERMISSIONS" :key="p">
              <td class="py-3 pl-5">{{ label }}</td>
              <td v-for="(r, k) in ADMIN_ROLES" :key="k" class="text-center">
                <Check v-if="r.perms.includes(p)" class="mx-auto size-4 text-mint-600" aria-label="Allowed" />
                <Minus v-else class="mx-auto size-4 text-line" aria-label="Not allowed" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <dl class="grid gap-4 border-t border-line p-5 sm:grid-cols-2 xl:grid-cols-4">
        <div v-for="(r, k) in ADMIN_ROLES" :key="k"><dt class="text-sm font-semibold">{{ r.label }}</dt><dd class="text-xs text-muted">{{ r.desc }}</dd></div>
      </dl>
    </section>

    <!-- Audit -->
    <section v-else class="card">
      <div class="flex flex-wrap gap-2 border-b border-line p-4">
        <label class="relative min-w-0 flex-1 sm:max-w-xs">
          <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input v-model.trim="filters.q" type="search" placeholder="Search actions" class="input !h-10 !pl-9" aria-label="Search audit log" />
        </label>
        <select v-model="filters.actor" class="input !h-10 !w-auto" aria-label="Admin">
          <option value="all">Everyone</option><option v-for="a in actors" :key="a">{{ a }}</option>
        </select>
      </div>
      <ol class="divide-y divide-line">
        <li v-for="a in audit" :key="a.id" class="flex gap-3 px-5 py-3.5">
          <UserAvatar :name="a.actor" size="sm" />
          <div class="min-w-0 flex-1 text-sm">
            <p><span class="font-medium">{{ a.actor }}</span> <span class="text-ink-soft">· {{ a.action }}</span></p>
            <p class="truncate text-xs text-muted">{{ a.target }}</p>
          </div>
          <time class="shrink-0 text-xs text-muted" :datetime="a.at">{{ dateTime(a.at) }}</time>
        </li>
        <li v-if="!audit.length" class="px-5 py-12 text-center text-sm text-muted">No entries match.</li>
      </ol>
      <p class="border-t border-line px-5 py-3 text-xs text-muted">The audit log is append-only. Entries can’t be edited or deleted, even by Super admins.</p>
    </section>

    <AppModal v-model="inviteOpen" title="Invite a teammate" size="sm">
      <div v-if="sentTo" class="p-6 text-center">
        <MailCheck class="mx-auto size-12 text-mint-500" />
        <p class="mt-3 font-semibold">Invite sent</p>
        <p class="mt-1 text-sm text-ink-soft">We emailed {{ sentTo }} a link that expires in 48 hours. They’ll set a password and turn on 2FA.</p>
        <AppButton class="mt-5" block @click="inviteOpen = false">Done</AppButton>
      </div>
      <form v-else class="p-5" @submit.prevent="invite">
        <label class="label" for="inv-name">Full name</label>
        <input id="inv-name" v-model="form.name" class="input" autocomplete="off" />
        <label class="label mt-4" for="inv-email">Work email</label>
        <input id="inv-email" v-model="form.email" type="email" class="input" placeholder="name@allmyneeds.ng" autocomplete="off" />
        <p class="label mt-4">Role</p>
        <div class="space-y-2">
          <label v-for="(r, k) in ADMIN_ROLES" :key="k" class="flex cursor-pointer gap-3 rounded-xl p-3 ring-1 transition" :class="form.role === k ? 'bg-brand-50 ring-brand-400' : 'ring-line hover:ring-brand-200'">
            <input v-model="form.role" type="radio" :value="k" class="mt-1 accent-brand-600" />
            <span><span class="block text-sm font-semibold">{{ r.label }}</span><span class="block text-xs text-muted">{{ r.desc }}</span></span>
          </label>
        </div>
        <p v-if="error" class="mt-3 text-sm text-rose-600" role="alert">{{ error }}</p>
        <AppButton type="submit" block class="mt-5" :disabled="busy">{{ busy ? 'Sending…' : 'Send invite' }}</AppButton>
      </form>
    </AppModal>

    <ReasonModal v-model="removeOpen" :title="removing?.status === 'invited' ? 'Revoke invite?' : 'Remove from team?'" danger :require-reason="false"
      :confirm-label="removing?.status === 'invited' ? 'Revoke invite' : 'Remove access'"
      :description="removing ? `${removing.name} will lose access to the admin panel immediately. Their past actions stay in the audit log.` : ''"
      :action="() => admin.removeMember(removing.id)" />
  </div>
</template>
