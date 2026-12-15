import { defineStore } from 'pinia'
import { ref } from 'vue'
import { MY_GIGS } from '@/data/artisanAccount'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)

/** The signed-in artisan's gigs (service listings). */
export const useGigsStore = defineStore('gigs', () => {
  const gigs = ref(MY_GIGS.map((g) => ({ ...g, images: g.images ?? [] })))
  const byId = (id) => gigs.value.find((g) => g.id === id)

  async function save(data) {
    await wait(800) // TODO(phase: API): POST/PUT /api/artisan/gigs
    if (data.id && byId(data.id)) {
      Object.assign(byId(data.id), data)
      return byId(data.id)
    }
    const gig = { ...data, id: `${slug(data.title)}-${Date.now().toString(36)}`, status: 'active', stats: { views: 0, inquiries: 0, orders: 0 }, created: new Date().toISOString() }
    gigs.value.unshift(gig)
    return gig
  }
  const toggle = (id) => { const g = byId(id); g.status = g.status === 'active' ? 'paused' : 'active' }
  const remove = (id) => { gigs.value = gigs.value.filter((g) => g.id !== id) }

  return { gigs, byId, save, toggle, remove }
})
