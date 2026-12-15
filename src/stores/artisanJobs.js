import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ARTISAN_JOBS } from '@/data/artisanAccount'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Bookings as seen by the artisan, plus quotes sent on job leads.
 * Lifecycle: request → accepted → funded (client paid escrow) → in_progress
 *            → awaiting_approval → completed (paid out)   |  request → declined
 */
export const useArtisanJobsStore = defineStore('artisanJobs', () => {
  const jobs = ref(ARTISAN_JOBS.map((j) => ({ ...j, history: j.history ?? [] })))
  const quotes = ref({}) // jobId -> { amount, days, note, at }

  const byId = (id) => jobs.value.find((j) => j.id === id)
  const requests = computed(() => jobs.value.filter((j) => j.status === 'request'))

  async function transition(id, status, note) {
    await wait(500) // TODO(phase: API): PATCH /api/artisan/bookings/:id
    const j = byId(id)
    j.status = status
    j.history.push({ status, note, at: new Date().toISOString() })
  }

  async function sendQuote(jobId, quote) {
    await wait(700) // TODO(phase: API): POST /api/jobs/:id/quotes
    quotes.value[jobId] = { ...quote, at: new Date().toISOString() }
  }

  return { jobs, quotes, byId, requests, transition, sendQuote }
})
