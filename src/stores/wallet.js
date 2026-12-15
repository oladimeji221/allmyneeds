import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { TRANSACTIONS } from '@/data/account'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const ref_ = () => 'TX' + Date.now().toString().slice(-11)

/** Wallet + bills. Simulated until the payments API is connected. */
export const useWalletStore = defineStore('wallet', () => {
  const balance = ref(48250)
  const escrow = ref(185000)
  const transactions = ref([...TRANSACTIONS])

  const spentThisMonth = computed(() => {
    const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)
    return transactions.value
      .filter((t) => t.amount < 0 && t.status !== 'failed' && new Date(t.date) >= start)
      .reduce((s, t) => s - t.amount, 0)
  })

  async function fund(amount) {
    await wait(900)
    balance.value += amount
    const tx = { id: ref_(), type: 'fund', title: 'Wallet top-up', meta: 'Card payment', amount, date: new Date().toISOString(), status: 'success' }
    transactions.value.unshift(tx)
    return tx
  }

  /** Pay a bill from the wallet. Returns the transaction used for the receipt. */
  async function payBill({ type, title, meta, amount, extra = {} }) {
    await wait(1200)
    if (amount > balance.value) throw new Error('Insufficient wallet balance. Top up and try again.')
    balance.value -= amount
    const tx = { id: ref_(), type, title, meta, amount: -amount, date: new Date().toISOString(), status: 'success', ...extra }
    transactions.value.unshift(tx)
    // 2% cashback on bills, credited instantly
    const back = Math.floor(amount * 0.02)
    if (back > 0) {
      balance.value += back
      transactions.value.unshift({ id: ref_() + 'C', type: 'cashback', title: 'Cashback', meta: title, amount: back, date: new Date().toISOString(), status: 'success' })
    }
    return tx
  }

  return { balance, escrow, transactions, spentThisMonth, fund, payBill }
})
