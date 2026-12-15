import { reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * Two-way bind a filter object to the URL query string.
 * Values equal to their default are omitted from the URL.
 * Booleans are stored as "1"; arrays as comma-separated strings.
 */
export function useQueryFilters(defaults) {
  const route = useRoute()
  const router = useRouter()

  const parse = (key, raw) => {
    const d = defaults[key]
    if (raw === undefined) return Array.isArray(d) ? [...d] : d
    if (typeof d === 'boolean') return raw === '1'
    if (typeof d === 'number') return Number(raw) || d
    if (Array.isArray(d)) return String(raw).split(',').filter(Boolean)
    return String(raw)
  }

  // Only act while we're still on the page that owns these filters; during navigation away the
  // watchers can fire once more, and must not rewrite the next page's query.
  const path = route.path
  const here = () => route.path === path

  const filters = reactive(Object.fromEntries(Object.keys(defaults).map((k) => [k, parse(k, route.query[k])])))

  watch(filters, () => {
    if (!here()) return
    const query = {}
    for (const [k, v] of Object.entries(filters)) {
      const d = defaults[k]
      if (Array.isArray(v) ? v.length === 0 : v === d || v === '' || v === false) continue
      query[k] = typeof v === 'boolean' ? '1' : Array.isArray(v) ? v.join(',') : String(v)
    }
    router.replace({ query })
  }, { deep: true })

  // Keep in sync when the query changes from outside (e.g. header mega-menu link).
  watch(() => route.query, (q) => {
    if (!here()) return
    for (const k of Object.keys(defaults)) {
      const next = parse(k, q[k])
      if (JSON.stringify(next) !== JSON.stringify(filters[k])) filters[k] = next
    }
  })

  function reset() {
    for (const [k, d] of Object.entries(defaults)) filters[k] = Array.isArray(d) ? [] : d
  }

  return { filters, reset }
}
