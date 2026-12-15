<script setup>
import { ref, computed } from 'vue'
import { Download } from 'lucide-vue-next'
import { useAdminStore } from '@/stores/admin'
import { naira, nairaShort, pctChange } from '@/lib/format'
import { downloadCsv } from '@/lib/csv'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import AppButton from '@/components/ui/AppButton.vue'
import BarChart from '@/components/admin/BarChart.vue'
import SegTabs from '@/components/admin/SegTabs.vue'
import UserCell from '@/components/admin/UserCell.vue'

const admin = useAdminStore()
const days = ref('30')
const n = computed(() => Number(days.value))
const cur = computed(() => admin.totals(n.value))
// Seed history covers 60 days, so there's no previous period for the 60-day view.
const prev = computed(() => (n.value <= 30 ? admin.totals(n.value, n.value) : null))
const delta = (k) => (prev.value ? pctChange(cur.value[k], prev.value[k]) : null)

// Categorical slots 1 and 2 of the validated palette (light mode). Orange is under 3:1 on white,
// so the chart ships with a legend, tooltips and a table view.
const SERIES = [
  { key: 'bookingFees', label: 'Booking fees', color: '#257de0' },
  { key: 'billCommission', label: 'Bill commissions', color: '#f47230' },
]
const label = (d) => d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })
const chart = computed(() => admin.daily(n.value).map((r) => ({ label: label(r.date), bookingFees: r.bookingFees, billCommission: r.billCommission })))

const PRODUCTS = [['payment', 'Escrow bookings'], ['airtime', 'Airtime'], ['data', 'Data bundles'], ['electricity', 'Electricity'], ['tv', 'TV subscriptions']]
const products = computed(() => PRODUCTS.map(([k, name]) => {
  const s = cur.value.bySource[k]
  return { k, name, ...s, rate: k === 'payment' ? admin.settings.serviceFee : admin.settings.commissions[k], share: cur.value.revenue ? s.revenue / cur.value.revenue : 0 }
}))

const topArtisans = computed(() => {
  const from = Date.now() - n.value * 86_400_000
  const by = {}
  for (const t of admin.transactions) {
    if (t.type !== 'payment' || t.status !== 'released' || new Date(t.at) < from) continue
    const r = (by[t.counterpartyId] ??= { id: t.counterpartyId, gross: 0, fees: 0, jobs: 0 })
    r.gross += t.amount; r.fees += t.revenue; r.jobs++
  }
  return Object.values(by).sort((a, b) => b.gross - a.gross).slice(0, 6)
})

function exportCsv() {
  downloadCsv(`allmyneeds-revenue-${n.value}d.csv`, [
    ['Date', (r) => r.label], ['Booking fees (NGN)', (r) => r.bookingFees], ['Bill commissions (NGN)', (r) => r.billCommission], ['Total (NGN)', (r) => r.bookingFees + r.billCommission],
  ], chart.value)
}
</script>

<template>
  <div>
    <DashTitle title="Revenue" subtitle="What AllMyNeeds earns: the escrow service fee plus commission on bill payments.">
      <SegTabs v-model="days" :tabs="[{ key: '7', label: '7 days' }, { key: '30', label: '30 days' }, { key: '60', label: '60 days' }]" />
      <AppButton variant="secondary" size="sm" @click="exportCsv"><Download class="size-4" /> Export</AppButton>
    </DashTitle>

    <div class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <div v-for="k in [['revenue', 'Total revenue'], ['bookingFees', 'Booking fees'], ['billCommission', 'Bill commissions'], ['gmv', 'Volume processed']]" :key="k[0]" class="card p-4 sm:p-5">
        <p class="text-sm text-ink-soft">{{ k[1] }}</p>
        <p class="mt-2 truncate text-lg font-bold tracking-tight tabular sm:text-2xl">{{ naira(cur[k[0]]) }}</p>
        <p class="mt-1 text-xs" :class="delta(k[0])?.startsWith('+') ? 'text-mint-600' : delta(k[0]) ? 'text-rose-600' : 'text-muted'">{{ delta(k[0]) ? `${delta(k[0])} vs previous ${n} days` : `Last ${n} days` }}</p>
      </div>
    </div>

    <section class="card mt-6 p-5">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h2 class="font-semibold">Daily revenue</h2>
        <p class="text-sm text-muted">Take rate <b class="text-ink tabular">{{ cur.gmv ? ((cur.revenue / cur.gmv) * 100).toFixed(2) : 0 }}%</b> of volume</p>
      </div>
      <BarChart class="mt-4" :rows="chart" :series="SERIES" :format="naira" :axis-format="nairaShort" :height="240" :caption="`Daily revenue by source, last ${n} days`" />
    </section>

    <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
      <section class="card overflow-hidden">
        <h2 class="px-5 pt-5 font-semibold">By product</h2>
        <div class="overflow-x-auto">
          <table class="mt-3 w-full text-sm">
            <thead><tr class="border-b border-line text-left text-xs text-muted"><th class="py-2.5 pl-5 font-medium">Product</th><th class="hidden text-right font-medium sm:table-cell">Transactions</th><th class="text-right font-medium">Volume</th><th class="hidden text-right font-medium md:table-cell">Rate</th><th class="pr-5 text-right font-medium">Revenue</th></tr></thead>
            <tbody class="divide-y divide-line">
              <tr v-for="p in products" :key="p.k">
                <td class="py-3 pl-5">
                  <p class="font-medium">{{ p.name }}</p>
                  <div class="mt-1.5 h-1.5 w-32 rounded-full bg-canvas"><div class="h-1.5 rounded-full bg-brand-500" :style="{ width: p.share * 100 + '%' }" /></div>
                </td>
                <td class="hidden text-right text-ink-soft tabular sm:table-cell">{{ p.count.toLocaleString() }}</td>
                <td class="text-right tabular">{{ nairaShort(p.volume) }}</td>
                <td class="hidden text-right text-ink-soft tabular md:table-cell">{{ p.rate }}%</td>
                <td class="pr-5 text-right"><p class="font-semibold tabular">{{ naira(p.revenue) }}</p><p class="text-xs text-muted tabular">{{ Math.round(p.share * 100) }}% of total</p></td>
              </tr>
            </tbody>
            <tfoot><tr class="border-t border-line font-semibold"><td class="py-3 pl-5">Total</td><td class="hidden text-right tabular sm:table-cell">{{ products.reduce((s, p) => s + p.count, 0).toLocaleString() }}</td><td class="text-right tabular">{{ nairaShort(cur.gmv) }}</td><td class="hidden md:table-cell" /><td class="pr-5 text-right tabular">{{ naira(cur.revenue) }}</td></tr></tfoot>
          </table>
        </div>
        <p class="border-t border-line px-5 py-3 text-xs text-muted">Rates are set in <RouterLink to="/admin/platform" class="text-brand-700 hover:underline">Platform settings</RouterLink>. Past transactions keep the rate in force when they happened.</p>
      </section>

      <section class="card p-5">
        <h2 class="font-semibold">Top-earning artisans</h2>
        <p class="text-xs text-muted">Released escrow, last {{ n }} days</p>
        <ol class="mt-4 space-y-3">
          <li v-for="(a, i) in topArtisans" :key="a.id" class="flex items-center gap-3">
            <span class="w-4 text-xs font-semibold text-muted tabular">{{ i + 1 }}</span>
            <UserCell class="min-w-0 flex-1" :user="admin.userById(a.id)" :sub="`${a.jobs} job${a.jobs === 1 ? '' : 's'} · ${naira(a.fees)} in fees`" />
            <span class="text-sm font-semibold tabular">{{ nairaShort(a.gross) }}</span>
          </li>
          <li v-if="!topArtisans.length" class="py-6 text-center text-sm text-muted">No released payments in this period.</li>
        </ol>
      </section>
    </div>
  </div>
</template>
