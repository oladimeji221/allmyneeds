import { Smartphone, Wifi, Zap, Tv, Lock, ArrowDownLeft, RotateCcw, Gift } from 'lucide-vue-next'

export const TX_META = {
  airtime: { icon: Smartphone, tone: 'bg-amber-50 text-amber-600', label: 'Airtime' },
  data: { icon: Wifi, tone: 'bg-sky-50 text-sky-600', label: 'Data' },
  electricity: { icon: Zap, tone: 'bg-yellow-50 text-yellow-600', label: 'Electricity' },
  tv: { icon: Tv, tone: 'bg-violet-50 text-violet-600', label: 'TV' },
  booking: { icon: Lock, tone: 'bg-brand-50 text-brand-600', label: 'Booking' },
  fund: { icon: ArrowDownLeft, tone: 'bg-mint-50 text-mint-600', label: 'Top-up' },
  refund: { icon: RotateCcw, tone: 'bg-mint-50 text-mint-600', label: 'Refund' },
  cashback: { icon: Gift, tone: 'bg-mint-50 text-mint-600', label: 'Cashback' },
}
