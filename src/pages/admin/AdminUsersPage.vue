<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Download, X } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { useQueryFilters } from '@/lib/useQueryFilters'
import { downloadCsv } from '@/lib/csv'
import { naira, timeAgo } from '@/lib/format'
import { categoryName } from '@/data/admin'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import AppButton from '@/components/ui/AppButton.vue'
import DataTable from '@/components/admin/DataTable.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import UserCell from '@/components/admin/UserCell.vue'

const admin = useAdminStore()
const router = useRouter()
const { filters, reset } = useQueryFilters({ q: '', role: 'all', status: 'all', kyc: 'all', sort: 'joined' })

const roleTabs = computed(() => [
  { key: 'all', label: 'Everyone', count: admin.users.length },
  { key: 'client', label: 'Clients', count: admin.users.filter((u) => u.role === 'client').length },
  { key: 'artisan', label: 'Artisans', count: admin.users.filter((u) => u.role === 'artisan').length },
])
const rows = computed(() => {
  const q = filters.q.trim().toLowerCase()
  return admin.users.filter((u) =>
    (filters.role === 'all' || u.role === filters.role) &&
    (filters.status === 'all' || u.status === filters.status) &&
    (filters.kyc === 'all' || u.kyc === filters.kyc) &&
    (!q || [u.name, u.email, u.phone.replace(/ /g, ''), u.id].some((v) => v.toLowerCase().includes(q.replace(/ /g, '')) || v.toLowerCase().includes(q))))
})
const filtered = computed(() => filters.q || filters.status !== 'all' || filters.kyc !== 'all')

const columns = [
  { key: 'name', label: 'User', sort: (u) => u.name },
  { key: 'role', label: 'Type', hide: 'md' },
  { key: 'location', label: 'Location', hide: 'xl' },
  { key: 'kyc', label: 'Verification', hide: 'lg' },
  { key: 'balance', label: 'Wallet', align: 'right', sort: true },
  { key: 'joined', label: 'Joined', hide: 'sm', sort: (u) => new Date(u.joined).getTime() },
  { key: 'lastActive', label: 'Last active', hide: 'lg', sort: (u) => new Date(u.lastActive).getTime() },
  { key: 'status', label: 'Status' },
]

function exportCsv() {
  downloadCsv(`allmyneeds-users-${new Date().toISOString().slice(0, 10)}.csv`, [
    ['ID', (u) => u.id], ['Name', (u) => u.name], ['Email', (u) => u.email], ['Phone', (u) => u.phone], ['Type', (u) => u.role],
    ['City', (u) => u.city], ['State', (u) => u.state], ['Verification', (u) => u.kyc], ['Status', (u) => u.status],
    ['Wallet balance (NGN)', (u) => u.balance], ['Joined', (u) => u.joined.slice(0, 10)],
  ], rows.value)
}
</script>

<template>
  <div>
    <DashTitle title="Users" subtitle="Everyone with an AllMyNeeds account: clients and artisans.">
      <AppButton variant="secondary" size="sm" @click="exportCsv"><Download class="size-4" /> Export CSV</AppButton>
    </DashTitle>

    <div class="card">
      <div class="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <SegTabs v-model="filters.role" :tabs="roleTabs" />
        <div class="ml-auto flex w-full flex-wrap gap-2 sm:w-auto">
          <label class="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input v-model.trim="filters.q" type="search" placeholder="Name, email or phone" class="input !h-10 !pl-9" aria-label="Search users" />
          </label>
          <select v-model="filters.status" class="input !h-10 !w-auto" aria-label="Account status">
            <option value="all">Any status</option><option value="active">Active</option><option value="pending">Pending</option><option value="suspended">Suspended</option>
          </select>
          <select v-model="filters.kyc" class="input !h-10 !w-auto" aria-label="Verification">
            <option value="all">Any verification</option><option value="verified">Verified</option><option value="pending">Awaiting review</option><option value="none">Not verified</option><option value="rejected">Rejected</option>
          </select>
          <button v-if="filtered" class="inline-flex h-10 items-center gap-1 rounded-xl px-3 text-sm text-ink-soft hover:bg-canvas" @click="reset"><X class="size-4" /> Clear</button>
        </div>
      </div>

      <DataTable :columns="columns" :rows="rows" clickable :initial-sort="filters.sort" :reset-key="JSON.stringify(filters)" @row-click="(u) => router.push(`/admin/users/${u.id}`)">
        <template #name="{ row }"><UserCell :user="row" /></template>
        <template #role="{ row }">
          <p class="capitalize">{{ row.role }}</p>
          <p v-if="row.category" class="text-xs text-muted">{{ categoryName(row.category) }}</p>
        </template>
        <template #location="{ row }"><span class="text-ink-soft">{{ row.city }}, {{ row.state }}</span></template>
        <template #kyc="{ row }"><StatusBadge set="admin" :status="row.kyc === 'pending' ? 'pending' : row.kyc" /></template>
        <template #balance="{ row }"><span class="font-medium tabular">{{ naira(row.balance) }}</span></template>
        <template #joined="{ row }"><span class="text-ink-soft">{{ timeAgo(row.joined) }}</span></template>
        <template #lastActive="{ row }"><span class="text-ink-soft">{{ timeAgo(row.lastActive) }}</span></template>
        <template #status="{ row }"><StatusBadge set="admin" :status="row.status" /></template>
        <template #empty>
          <p class="font-medium">No users match</p>
          <p class="mt-1 text-sm text-muted">Try a different name, or clear the filters.</p>
        </template>
      </DataTable>
    </div>
  </div>
</template>
