import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const KEY = 'amn:saved'

/** Bookmarked artisans, jobs and listings, kept in localStorage until accounts exist. */
export const useSavedStore = defineStore('saved', () => {
  const items = ref(JSON.parse(localStorage.getItem(KEY) ?? '[]'))
  watch(items, (v) => localStorage.setItem(KEY, JSON.stringify(v)), { deep: true })

  const key = (type, id) => `${type}:${id}`
  const has = (type, id) => items.value.includes(key(type, id))
  function toggle(type, id) {
    const k = key(type, id)
    items.value = has(type, id) ? items.value.filter((i) => i !== k) : [...items.value, k]
  }
  return { items, has, toggle }
})
