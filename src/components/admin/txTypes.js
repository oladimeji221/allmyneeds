import { ArrowDownToLine, ArrowUpFromLine, ShieldCheck, Smartphone, Wifi, Zap, Tv, SlidersHorizontal } from 'lucide-vue-next'

// Labels, icons and a one-line description for each admin transaction type.
export const TX_TYPES = {
  deposit: { label: 'Deposit', icon: ArrowDownToLine, tone: 'bg-mint-50 text-mint-600' },
  withdrawal: { label: 'Withdrawal', icon: ArrowUpFromLine, tone: 'bg-violet-50 text-violet-600' },
  payment: { label: 'Escrow payment', icon: ShieldCheck, tone: 'bg-brand-50 text-brand-600' },
  airtime: { label: 'Airtime', icon: Smartphone, tone: 'bg-amber-50 text-amber-600' },
  data: { label: 'Data', icon: Wifi, tone: 'bg-sky-50 text-sky-600' },
  electricity: { label: 'Electricity', icon: Zap, tone: 'bg-yellow-50 text-yellow-700' },
  tv: { label: 'TV', icon: Tv, tone: 'bg-rose-50 text-rose-600' },
  adjustment: { label: 'Adjustment', icon: SlidersHorizontal, tone: 'bg-canvas text-ink-soft' },
}

export function describeTx(t, userById) {
  switch (t.type) {
    case 'airtime': return `${t.network} · ${t.phone}`
    case 'data': return `${t.network} ${t.plan} · ${t.phone}`
    case 'electricity': return `${t.disco} · ${t.meter}`
    case 'tv': return `${t.provider} ${t.plan} · ${t.smartcard}`
    case 'deposit': return t.method
    case 'withdrawal': return t.bank
    case 'payment': return `${t.service} · to ${userById(t.counterpartyId)?.name ?? '—'}`
    case 'adjustment': return `${t.direction === 'credit' ? 'Credit' : 'Debit'} · ${t.reason}`
    default: return ''
  }
}

/** Money in (+) or out (−) from the user's point of view. */
export const signOf = (t) => (t.type === 'deposit' || (t.type === 'adjustment' && t.direction === 'credit') ? '+' : '−')
