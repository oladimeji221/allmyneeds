// Admin notifications. Kept apart from data/admin.js so the shared inbox store
// doesn't pull the whole admin data set into every dashboard's bundle.
const ago = (days, h, m) => {
  const d = new Date(Date.now() - days * 86_400_000)
  d.setHours(h, m, 0, 0)
  if (d > Date.now()) d.setTime(Date.now() - (days + 1) * 9 * 60_000)
  return d.toISOString()
}

export const ADMIN_NOTIFICATIONS = [
  { id: 'an1', kind: 'payment', title: 'Large withdrawal needs review', body: '₦640,000 to a payout account that was added 2 days ago.', at: ago(0, 9, 30), read: false, to: '/admin/withdrawals' },
  { id: 'an2', kind: 'system', title: 'Off-platform payment detected', body: 'A chat was auto-flagged for asking a client to pay outside escrow.', at: ago(0, 9, 48), read: false, to: '/admin/moderation' },
  { id: 'an3', kind: 'booking', title: 'New dispute opened', body: 'Aisha Bello disputed a ₦145,000 bathroom fitting.', at: ago(2, 10, 5), read: false, to: '/admin/disputes' },
  { id: 'an4', kind: 'job', title: 'Artisans waiting for verification', body: 'New ID documents were submitted today.', at: ago(0, 8, 15), read: true, to: '/admin/verifications' },
  { id: 'an5', kind: 'payment', title: 'Electricity vending delays', body: 'Ikeja Electric tokens are taking up to 5 minutes. 3 purchases are pending.', at: ago(1, 7, 50), read: true, to: '/admin/transactions?type=electricity&status=pending' },
  { id: 'an6', kind: 'system', title: 'Weekly report is ready', body: 'Revenue is up on last week, driven by data bundles.', at: ago(3, 8, 0), read: true, to: '/admin/revenue' },
]
