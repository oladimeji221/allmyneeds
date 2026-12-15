<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Table2, BarChart3 } from 'lucide-vue-next'

/**
 * Vertical bar chart, single or stacked.
 * rows:   [{ label: string, ...values }]
 * series: [{ key, label, color }] — colours come from a validated categorical order, in fixed slots.
 * Marks follow the dataviz rules: thin bars, 4px rounded data-end, 2px surface gap between stacked
 * segments, recessive grid, per-bar hover/focus tooltip, legend for 2+ series, and a table view.
 */
const props = defineProps({
  rows: { type: Array, required: true },
  series: { type: Array, required: true },
  format: { type: Function, default: (v) => String(v) },
  axisFormat: { type: Function, default: null },
  height: { type: Number, default: 220 },
  labelEvery: { type: Number, default: 0 }, // 0 = auto
  caption: { type: String, default: 'Chart' },
})

const root = ref(null)
const svgEl = ref(null)
const width = ref(600)
let ro
onMounted(() => {
  ro = new ResizeObserver(([e]) => (width.value = Math.max(240, e.contentRect.width)))
  ro.observe(root.value)
})
onBeforeUnmount(() => ro?.disconnect())

const showTable = ref(false)
const hover = ref(-1)

const PAD = { top: 8, right: 4, bottom: 24, left: 44 }
const plotW = computed(() => width.value - PAD.left - PAD.right)
const plotH = computed(() => props.height - PAD.top - PAD.bottom)
const total = (r) => props.series.reduce((s, x) => s + (r[x.key] || 0), 0)

// "Nice" axis maximum and 4 ticks.
const ticks = computed(() => {
  const max = Math.max(1, ...props.rows.map(total))
  const raw = max / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)
  return [0, 1, 2, 3, 4].map((i) => i * step)
})
const yMax = computed(() => ticks.value.at(-1))
const y = (v) => PAD.top + plotH.value - (v / yMax.value) * plotH.value

const band = computed(() => plotW.value / props.rows.length)
const barW = computed(() => Math.max(3, Math.min(28, band.value * 0.62)))
const every = computed(() => props.labelEvery || Math.ceil(props.rows.length / Math.max(2, Math.floor(plotW.value / 64))))

/** Path for a bar segment; only the top segment gets rounded corners. */
function seg(x, top, bottom, w, rounded) {
  const h = bottom - top
  if (h <= 0) return ''
  const r = rounded ? Math.min(4, w / 2, h) : 0
  return `M${x},${bottom}V${top + r}${r ? `Q${x},${top} ${x + r},${top}` : ''}H${x + w - r}${r ? `Q${x + w},${top} ${x + w},${top + r}` : ''}V${bottom}Z`
}
const bars = computed(() => props.rows.map((r, i) => {
  const x = PAD.left + i * band.value + (band.value - barW.value) / 2
  let acc = 0
  const visible = props.series.filter((s) => (r[s.key] || 0) > 0)
  const segs = visible.map((s, j) => {
    const v = r[s.key]
    const bottom = y(acc) - (j > 0 ? 2 : 0) // 2px surface gap between stacked segments
    acc += v
    const top = y(acc)
    return { key: s.key, color: s.color, d: seg(x, Math.min(top, bottom - 0.5), bottom, barW.value, j === visible.length - 1) }
  })
  return { i, x, segs, row: r, total: total(r) }
}))

const tip = computed(() => {
  if (hover.value < 0) return null
  const b = bars.value[hover.value]
  const left = Math.min(Math.max(b.x + barW.value / 2, 90), width.value - 90)
  return { left, top: y(b.total) + (svgEl.value?.offsetTop ?? 0) - 8, row: b.row, total: b.total }
})
const axisFmt = (v) => (props.axisFormat ?? props.format)(v)
</script>

<template>
  <figure ref="root" class="relative">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
      <ul v-if="series.length > 1" class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft" aria-label="Legend">
        <li v-for="s in series" :key="s.key" class="flex items-center gap-1.5"><span class="size-2.5 rounded-[3px]" :style="{ background: s.color }" />{{ s.label }}</li>
      </ul>
      <span v-else />
      <button type="button" class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-ink-soft hover:bg-canvas" @click="showTable = !showTable">
        <component :is="showTable ? BarChart3 : Table2" class="size-3.5" /> {{ showTable ? 'Chart' : 'Table' }}
      </button>
    </div>

    <svg v-if="!showTable" ref="svgEl" :width="width" :height="height" class="block overflow-visible" role="img" :aria-label="caption" @pointerleave="hover = -1">
      <!-- recessive grid + y labels -->
      <g>
        <template v-for="t in ticks" :key="t">
          <line :x1="PAD.left" :x2="width - PAD.right" :y1="y(t)" :y2="y(t)" class="stroke-line" :stroke-dasharray="t ? '2 4' : ''" />
          <text :x="PAD.left - 8" :y="y(t)" dy="0.32em" text-anchor="end" class="fill-muted text-[10px] tabular">{{ axisFmt(t) }}</text>
        </template>
      </g>
      <!-- bars: the full-height column is the hit target -->
      <g v-for="b in bars" :key="b.i" tabindex="0" class="outline-none" :aria-label="`${b.row.label}: ${series.map((s) => `${s.label} ${format(b.row[s.key] || 0)}`).join(', ')}`"
        @pointerenter="hover = b.i" @focus="hover = b.i" @blur="hover = -1">
        <rect :x="PAD.left + b.i * band" :y="PAD.top" :width="band" :height="plotH" fill="transparent" />
        <path v-for="s in b.segs" :key="s.key" :d="s.d" :fill="s.color" :opacity="hover >= 0 && hover !== b.i ? 0.45 : 1" class="transition-opacity" />
        <text v-if="b.i % every === 0 || b.i === rows.length - 1" :x="b.x + barW / 2" :y="height - 6" text-anchor="middle" class="fill-muted text-[10px]">{{ b.row.label }}</text>
      </g>
    </svg>

    <div v-if="tip && !showTable" class="pointer-events-none absolute z-10 min-w-36 -translate-x-1/2 -translate-y-full rounded-xl bg-white px-3 py-2 text-xs shadow-lift ring-1 ring-line"
      :style="{ left: tip.left + 'px', top: tip.top + 'px' }">
      <p class="text-muted">{{ tip.row.label }}</p>
      <p v-if="series.length > 1" class="mt-0.5 text-sm font-bold tabular">{{ format(tip.total) }}</p>
      <div v-for="s in series" :key="s.key" class="mt-1 flex items-center gap-2">
        <span class="h-0.5 w-3 rounded" :style="{ background: s.color }" />
        <span class="font-semibold text-ink tabular" :class="series.length === 1 && 'text-sm'">{{ format(tip.row[s.key] || 0) }}</span>
        <span v-if="series.length > 1" class="text-muted">{{ s.label }}</span>
      </div>
    </div>

    <div v-if="showTable" class="max-h-72 overflow-auto rounded-xl ring-1 ring-line">
      <table class="w-full text-xs">
        <caption class="sr-only">{{ caption }}</caption>
        <thead class="sticky top-0 bg-canvas text-left text-muted">
          <tr><th class="px-3 py-2 font-medium">Date</th><th v-for="s in series" :key="s.key" class="px-3 py-2 text-right font-medium">{{ s.label }}</th><th v-if="series.length > 1" class="px-3 py-2 text-right font-medium">Total</th></tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="r in rows" :key="r.label"><td class="px-3 py-1.5">{{ r.label }}</td><td v-for="s in series" :key="s.key" class="px-3 py-1.5 text-right tabular">{{ format(r[s.key] || 0) }}</td><td v-if="series.length > 1" class="px-3 py-1.5 text-right font-semibold tabular">{{ format(total(r)) }}</td></tr>
        </tbody>
      </table>
    </div>
  </figure>
</template>
