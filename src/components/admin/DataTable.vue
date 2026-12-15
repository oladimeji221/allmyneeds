<script setup>
import { ref, computed, watch } from 'vue'
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-vue-next'

/**
 * Sortable, paginated table. Filtering stays with the page; this only sorts and pages.
 * columns: [{ key, label, align?: 'right', hide?: 'sm'|'md'|'lg'|'xl', sort?: true | (row) => value, class? }]
 * Each cell can be overridden with a slot named after the column key: <template #amount="{ row }">.
 */
const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  rowKey: { type: String, default: 'id' },
  pageSize: { type: Number, default: 12 },
  clickable: Boolean,
  initialSort: { type: String, default: '' },
  initialDir: { type: String, default: 'desc' },
  resetKey: { type: String, default: '' }, // change it (e.g. when filters change) to jump back to page 1
  dense: Boolean,
})
const emit = defineEmits(['row-click'])

const HIDE = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell' }
const sortKey = ref(props.initialSort)
const dir = ref(props.initialDir)
const page = ref(1)

function toggleSort(col) {
  if (!col.sort) return
  if (sortKey.value === col.key) dir.value = dir.value === 'asc' ? 'desc' : 'asc'
  else { sortKey.value = col.key; dir.value = 'desc' }
}
const sorted = computed(() => {
  const col = props.columns.find((c) => c.key === sortKey.value)
  if (!col?.sort) return props.rows
  const get = typeof col.sort === 'function' ? col.sort : (r) => r[col.key]
  const m = dir.value === 'asc' ? 1 : -1
  return [...props.rows].sort((a, b) => {
    const x = get(a); const y = get(b)
    return (typeof x === 'string' ? x.localeCompare(y) : x - y) * m
  })
})
const pages = computed(() => Math.max(1, Math.ceil(sorted.value.length / props.pageSize)))
const visible = computed(() => sorted.value.slice((page.value - 1) * props.pageSize, page.value * props.pageSize))
watch(() => props.resetKey, () => (page.value = 1))
watch(pages, (n) => { if (page.value > n) page.value = n }) // rows removed (e.g. an approved item left the queue)
const from = computed(() => (sorted.value.length ? (page.value - 1) * props.pageSize + 1 : 0))
const to = computed(() => Math.min(page.value * props.pageSize, sorted.value.length))
// Compact page list: 1 … 4 5 6 … 20
const pageList = computed(() => {
  const n = pages.value; const p = page.value
  const set = [...new Set([1, p - 1, p, p + 1, n])].filter((x) => x >= 1 && x <= n).sort((a, b) => a - b)
  return set.flatMap((x, i) => (i && x - set[i - 1] > 1 ? ['…', x] : [x]))
})
const cellCls = (c) => [HIDE[c.hide], c.align === 'right' && 'text-right', c.class]
</script>

<template>
  <div>
    <div class="-mx-px overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-line text-left text-xs text-muted">
            <th v-for="c in columns" :key="c.key" scope="col" class="px-4 py-2.5 font-medium whitespace-nowrap first:pl-5 last:pr-5" :class="cellCls(c)"
              :aria-sort="sortKey === c.key ? (dir === 'asc' ? 'ascending' : 'descending') : undefined">
              <button v-if="c.sort" type="button" class="inline-flex items-center gap-1 hover:text-ink" :class="sortKey === c.key && 'text-ink'" @click="toggleSort(c)">
                {{ c.label }}
                <ChevronUp v-if="sortKey === c.key && dir === 'asc'" class="size-3.5" />
                <ChevronDown v-else-if="sortKey === c.key" class="size-3.5" />
              </button>
              <template v-else>{{ c.label }}</template>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="row in visible" :key="row[rowKey]"
            :class="clickable && 'cursor-pointer transition hover:bg-canvas focus-visible:bg-brand-50 focus-visible:outline-none'"
            :tabindex="clickable ? 0 : undefined"
            @click="clickable && emit('row-click', row)" @keydown.enter="clickable && emit('row-click', row)">
            <td v-for="c in columns" :key="c.key" class="px-4 align-middle first:pl-5 last:pr-5" :class="[cellCls(c), dense ? 'py-2' : 'py-3']">
              <slot :name="c.key" :row="row">{{ row[c.key] }}</slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="!rows.length" class="px-5 py-12 text-center"><slot name="empty"><p class="text-sm text-muted">Nothing here.</p></slot></div>

    <div v-if="rows.length > pageSize" class="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm">
      <p class="text-muted tabular">{{ from }}–{{ to }} of {{ rows.length.toLocaleString() }}</p>
      <nav class="flex items-center gap-1" aria-label="Pagination">
        <button class="grid size-8 place-items-center rounded-lg hover:bg-canvas disabled:opacity-40" :disabled="page === 1" aria-label="Previous page" @click="page--"><ChevronLeft class="size-4" /></button>
        <template v-for="(p, i) in pageList" :key="i">
          <span v-if="p === '…'" class="px-1 text-muted">…</span>
          <button v-else class="hidden h-8 min-w-8 rounded-lg px-2 tabular sm:block" :class="p === page ? 'bg-brand-600 font-semibold text-white' : 'hover:bg-canvas'" :aria-current="p === page ? 'page' : undefined" @click="page = p">{{ p }}</button>
        </template>
        <span class="px-2 text-muted tabular sm:hidden">{{ page }} / {{ pages }}</span>
        <button class="grid size-8 place-items-center rounded-lg hover:bg-canvas disabled:opacity-40" :disabled="page === pages" aria-label="Next page" @click="page++"><ChevronRight class="size-4" /></button>
      </nav>
    </div>
  </div>
</template>
