import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { PAYOUTS } from '@/data/artisanAccount'
import { useArtisanJobsStore } from './artisanJobs'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** Artisan earnings & payouts. Simulated until the payments API is connected. */
export const useEarningsStore = defineStore('earnings', () => {
  const available = ref(212500)
  const payouts = ref([...PAYOUTS])
  const bank = ref({ name: 'GTBank', number: '0123452231', holder: 'Oladimeji Emilolorun' })
  const FEE_RATE = 0.05 // platform fee on completed jobs

  const inEscrow = computed(() =>
    useArtisanJobsStore().jobs.filter((j) => ['funded', 'in_progress', 'awaiting_approval'].includes(j.status)).reduce((s, j) => s + j.amount * (1 - FEE_RATE), 0),
  )
  const withdrawn = computed(() => payouts.value.filter((p) => p.status !== 'failed').reduce((s, p) => s + p.amount, 0))

  async function withdraw(amount) {
    await wait(1100)
    if (amount > available.value) throw new Error('Amount is more than your available balance.')
    available.value -= amount
    const p = { id: 'PO-' + Date.now().toString().slice(-4), amount, date: new Date().toISOString(), status: 'processing', bank: `${bank.value.name} •••• ${bank.value.number.slice(-4)}` }
    payouts.value.unshift(p)
    return p
  }

  /** Called when a client approves a job: net amount becomes withdrawable. */
  function credit(gross) {
    available.value += Math.round(gross * (1 - FEE_RATE))
  }

  return { available, payouts, bank, inEscrow, withdrawn, FEE_RATE, withdraw, credit }
})
