import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  ADMIN_USERS, ADMIN_TRANSACTIONS, ADMIN_VERIFICATIONS, ADMIN_DISPUTES, ADMIN_FLAGS,
  ADMIN_TEAM, ADMIN_AUDIT, DEFAULT_SETTINGS, LISTING_REPORTS,
} from '@/data/admin'
import { useAuthStore } from './auth'

const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms))
// JSON copy, not structuredClone: values may be Vue reactive proxies, which can't be structured-cloned.
export const clone = (v) => JSON.parse(JSON.stringify(v))
const now = () => new Date().toISOString()
const DAY = 86_400_000
export const BILL_TYPES = ['airtime', 'data', 'electricity', 'tv']

/** What AllMyNeeds earned on one transaction, at the given rates. */
export function revenueOf(t, rates) {
  if (t.type === 'payment') {
    if (t.status === 'released') return Math.round(t.amount * (t.artisanShare ?? 100) / 100 * rates.serviceFee / 100)
    return 0
  }
  if (BILL_TYPES.includes(t.type) && t.status === 'success') return Math.round(t.amount * rates.commissions[t.type] / 100)
  return 0
}

/**
 * Admin back office. Every mutation is simulated, then written to the audit log.
 * TODO(phase: API): each action maps to one /api/admin/* call; the audit log is written server-side.
 */
export const useAdminStore = defineStore('admin', () => {
  const auth = useAuthStore()
  const me = computed(() => auth.user?.name ?? 'Admin')

  const settings = ref(clone(DEFAULT_SETTINGS))
  const users = ref(clone(ADMIN_USERS))
  // Freeze each transaction's revenue at the rates in force when it happened.
  const transactions = ref(clone(ADMIN_TRANSACTIONS).map((t) => ({ ...t, revenue: revenueOf(t, DEFAULT_SETTINGS) })))
  const verifications = ref(clone(ADMIN_VERIFICATIONS).map((v) => ({ ...v, status: 'pending' })))
  const disputes = ref(clone(ADMIN_DISPUTES))
  const flags = ref(clone(ADMIN_FLAGS))
  const team = ref(clone(ADMIN_TEAM))
  const audit = ref(clone(ADMIN_AUDIT))
  const listingState = ref(Object.fromEntries(Object.entries(LISTING_REPORTS).map(([id, reports]) => [id, { reports }])))

  // ---------- lookups ----------
  const userById = (id) => users.value.find((u) => u.id === id)
  const txById = (id) => transactions.value.find((t) => t.id === id)
  const txForUser = (id) => transactions.value.filter((t) => t.userId === id || t.counterpartyId === id)

  // ---------- queues (sidebar badges) ----------
  const pendingWithdrawals = computed(() => transactions.value.filter((t) => t.type === 'withdrawal' && t.status === 'pending'))
  const pendingVerifications = computed(() => verifications.value.filter((v) => v.status === 'pending'))
  const openDisputes = computed(() => disputes.value.filter((d) => d.status === 'open'))
  const openFlags = computed(() => flags.value.filter((f) => f.status === 'open'))
  const counts = computed(() => ({
    withdrawals: pendingWithdrawals.value.length,
    verifications: pendingVerifications.value.length,
    disputes: openDisputes.value.length,
    flags: openFlags.value.length,
  }))

  // ---------- money ----------
  const inEscrow = computed(() => transactions.value.filter((t) => t.type === 'payment' && ['held', 'disputed'].includes(t.status)).reduce((s, t) => s + t.amount, 0))
  const walletFloat = computed(() => users.value.reduce((s, u) => s + u.balance, 0))
  const since = (days) => Date.now() - days * DAY
  /** Totals for a window of `days`, optionally offset back by `offset` days (for period-over-period). */
  function totals(days, offset = 0) {
    const from = since(days + offset); const to = since(offset)
    const inWin = transactions.value.filter((t) => { const x = new Date(t.at).getTime(); return x >= from && x < to })
    const ok = inWin.filter((t) => ['success', 'released', 'held', 'disputed'].includes(t.status))
    const gmv = ok.filter((t) => t.type === 'payment' || BILL_TYPES.includes(t.type)).reduce((s, t) => s + t.amount, 0)
    const revenue = inWin.reduce((s, t) => s + t.revenue, 0)
    const bookingFees = inWin.filter((t) => t.type === 'payment').reduce((s, t) => s + t.revenue, 0)
    const deposits = ok.filter((t) => t.type === 'deposit').reduce((s, t) => s + t.amount, 0)
    const withdrawals = ok.filter((t) => t.type === 'withdrawal').reduce((s, t) => s + t.amount, 0)
    const bySource = Object.fromEntries(['payment', ...BILL_TYPES].map((k) => [k, {
      count: ok.filter((t) => t.type === k).length,
      volume: ok.filter((t) => t.type === k).reduce((s, t) => s + t.amount, 0),
      revenue: inWin.filter((t) => t.type === k).reduce((s, t) => s + t.revenue, 0),
    }]))
    const failed = inWin.filter((t) => t.status === 'failed').length
    return { gmv, revenue, bookingFees, billCommission: revenue - bookingFees, deposits, withdrawals, bySource, count: inWin.length, failed, successRate: inWin.length ? 1 - failed / inWin.length : 1 }
  }
  /** One row per day, oldest first, ending today. */
  function daily(days) {
    const rows = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * DAY); d.setHours(0, 0, 0, 0)
      rows.push({ date: d, key: d.toDateString(), gmv: 0, bookingFees: 0, billCommission: 0, signups: 0 })
    }
    const byKey = Object.fromEntries(rows.map((r) => [r.key, r]))
    for (const t of transactions.value) {
      const r = byKey[new Date(t.at).toDateString()]
      if (!r) continue
      if ((t.type === 'payment' || BILL_TYPES.includes(t.type)) && t.status !== 'failed' && t.status !== 'refunded') r.gmv += t.amount
      if (t.type === 'payment') r.bookingFees += t.revenue
      else r.billCommission += t.revenue
    }
    for (const u of users.value) { const r = byKey[new Date(u.joined).toDateString()]; if (r) r.signups++ }
    return rows
  }

  // ---------- audit ----------
  function log(action, target) {
    audit.value.unshift({ id: `AU-${Date.now()}`, actor: me.value, action, target, at: now() })
  }

  // ---------- users ----------
  async function setUserStatus(id, status, reason = '') {
    await wait()
    const u = userById(id)
    u.status = status
    u.suspendedReason = status === 'suspended' ? reason : undefined
    log(status === 'suspended' ? 'Suspended user' : 'Reactivated user', `${u.name}${reason ? ` · ${reason}` : ''}`)
  }
  /** Manual credit (+) or debit (−) with a mandatory reason. */
  async function adjustBalance(id, amount, reason) {
    await wait()
    const u = userById(id)
    if (u.balance + amount < 0) throw new Error(`That would leave ${u.name.split(' ')[0]} with a negative balance.`)
    u.balance += amount
    const t = { id: `ADJ-${Date.now().toString().slice(-8)}`, type: 'adjustment', userId: id, amount: Math.abs(amount), direction: amount > 0 ? 'credit' : 'debit', reason, at: now(), status: 'success', revenue: 0, by: me.value }
    transactions.value.unshift(t)
    log(amount > 0 ? 'Credited wallet' : 'Debited wallet', `${u.name} · ₦${Math.abs(amount).toLocaleString('en-NG')} · ${reason}`)
    return t
  }

  // ---------- withdrawals ----------
  async function approveWithdrawal(id) {
    await wait(700)
    const t = txById(id)
    Object.assign(t, { status: 'success', reviewedBy: me.value, reviewedAt: now() })
    log('Approved withdrawal', `${t.id} · ₦${t.amount.toLocaleString('en-NG')} · ${userById(t.userId).name}`)
  }
  async function rejectWithdrawal(id, reason) {
    await wait(700)
    const t = txById(id)
    Object.assign(t, { status: 'failed', reviewedBy: me.value, reviewedAt: now(), rejectReason: reason })
    userById(t.userId).balance += t.amount // funds go back to the artisan's balance
    log('Rejected withdrawal', `${t.id} · ${reason}`)
  }

  // ---------- bills ----------
  async function retryTransaction(id) {
    await wait(1200)
    const t = txById(id)
    t.status = 'success'
    if (t.type === 'electricity') t.token = Array.from({ length: 5 }, () => String(Math.floor(1000 + Math.random() * 9000))).join('-')
    t.revenue = revenueOf(t, settings.value)
    log('Retried transaction', `${t.id} · delivered`)
  }
  async function refundTransaction(id, reason) {
    await wait()
    const t = txById(id)
    t.status = 'refunded'; t.revenue = 0; t.refundReason = reason
    userById(t.userId).balance += t.amount
    log('Refunded transaction', `${t.id} · ₦${t.amount.toLocaleString('en-NG')} · ${reason}`)
  }

  // ---------- verifications ----------
  async function reviewVerification(id, approve, reason = '') {
    await wait(600)
    const v = verifications.value.find((x) => x.id === id)
    Object.assign(v, { status: approve ? 'approved' : 'rejected', reviewedBy: me.value, reviewedAt: now(), note: reason })
    const u = userById(v.userId)
    u.kyc = approve ? 'verified' : 'rejected'
    u.kycNote = reason || undefined
    log(approve ? 'Approved artisan verification' : 'Rejected artisan verification', `${u.name}${reason ? ` · ${reason}` : ''}`)
  }

  // ---------- disputes ----------
  /** outcome: release (100% to artisan) | refund (100% to client) | split (artisanShare %). */
  async function resolveDispute(id, { outcome, artisanShare, note }) {
    await wait(800)
    const d = disputes.value.find((x) => x.id === id)
    const share = outcome === 'release' ? 100 : outcome === 'refund' ? 0 : artisanShare
    d.status = 'resolved'
    d.resolution = { outcome, artisanShare: share, note, by: me.value, at: now() }
    const t = txById(d.paymentId)
    if (t) {
      Object.assign(t, { status: share > 0 ? 'released' : 'refunded', artisanShare: share })
      t.revenue = revenueOf(t, settings.value)
    }
    const toClient = Math.round(d.amount * (100 - share) / 100)
    const toArtisan = d.amount - toClient
    userById(d.clientId).balance += toClient
    userById(d.artisanId).balance += toArtisan - (t?.revenue ?? 0)
    log('Resolved dispute', `${d.id} · ${outcome === 'split' ? `split ${share}/${100 - share}` : outcome === 'release' ? 'released to artisan' : 'refunded to client'}`)
  }

  // ---------- moderation ----------
  async function resolveFlag(id, action, note = '') {
    await wait(500)
    const f = flags.value.find((x) => x.id === id)
    const labels = { dismiss: 'Dismissed, no action', warn: 'Warning sent', remove: 'Content removed', suspend: 'Account suspended' }
    Object.assign(f, { status: 'resolved', resolution: labels[action], resolvedBy: me.value, note })
    if (action === 'suspend') {
      const u = userById(f.subjectId)
      u.status = 'suspended'; u.suspendedReason = f.reason
    }
    const target = f.targetId ?? f.targetTo?.split('/').pop()
    if (action === 'remove' && target) listingState.value[target] = { ...listingState.value[target], status: 'removed', featured: false }
    log(`Moderation: ${labels[action].toLowerCase()}`, `${f.id} · ${f.title}`)
  }
  async function sendModeratorMessage(id, text) {
    await wait(300)
    const f = flags.value.find((x) => x.id === id)
    f.thread.push({ from: 'admin', text, at: now() })
    f.joined = true
    log('Joined conversation as moderator', `${f.id} · ${f.title}`)
  }

  // ---------- listings ----------
  async function setListing(id, patch, label) {
    await wait(300)
    listingState.value[id] = { ...listingState.value[id], ...patch }
    log(label, id)
  }

  // ---------- team ----------
  async function invite({ name, email, role }) {
    await wait(600)
    if (team.value.some((m) => m.email.toLowerCase() === email.toLowerCase())) throw new Error('That email is already on the team.')
    team.value.push({ id: `ADM-${Date.now()}`, name, email, role, status: 'invited', invitedAt: now(), lastActive: null, twoFactor: false })
    log('Invited team member', `${email} (${role})`)
  }
  async function setRole(id, role) {
    await wait(300)
    const m = team.value.find((x) => x.id === id)
    log('Changed role', `${m.name} · ${m.role} → ${role}`)
    m.role = role
  }
  async function removeMember(id) {
    await wait(400)
    const m = team.value.find((x) => x.id === id)
    team.value = team.value.filter((x) => x.id !== id)
    log(m.status === 'invited' ? 'Revoked invite' : 'Removed team member', m.email)
  }

  // ---------- platform settings ----------
  async function saveSettings(next) {
    await wait(600)
    const changes = []
    const walk = (a, b, path) => {
      for (const k of Object.keys(b)) {
        if (typeof b[k] === 'object' && b[k] !== null) walk(a[k], b[k], [...path, k])
        else if (a[k] !== b[k]) changes.push(`${[...path, k].join('.')}: ${a[k]} → ${b[k]}`)
      }
    }
    walk(settings.value, next, [])
    settings.value = clone(next)
    if (changes.length) log('Updated platform settings', changes.join(', '))
    return changes.length
  }

  return {
    settings, users, transactions, verifications, disputes, flags, team, audit, listingState,
    userById, txById, txForUser,
    pendingWithdrawals, pendingVerifications, openDisputes, openFlags, counts,
    inEscrow, walletFloat, totals, daily,
    setUserStatus, adjustBalance, approveWithdrawal, rejectWithdrawal, retryTransaction, refundTransaction,
    reviewVerification, resolveDispute, resolveFlag, sendModeratorMessage, setListing,
    invite, setRole, removeMember, saveSettings,
  }
})
