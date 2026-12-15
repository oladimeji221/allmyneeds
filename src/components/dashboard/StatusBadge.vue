<script setup>
import { computed } from 'vue'
import { BOOKING_STATUSES } from '@/data/account'
import { JOB_STATUSES } from '@/data/artisanAccount'

const props = defineProps({ status: String, set: { type: String, default: 'booking' } })
const extra = {
  success: { label: 'Successful', tone: 'bg-mint-50 text-mint-600' },
  failed: { label: 'Failed', tone: 'bg-rose-50 text-rose-600' },
  held: { label: 'In escrow', tone: 'bg-brand-50 text-brand-700' },
  open: { label: 'Open', tone: 'bg-mint-50 text-mint-600' },
  closed: { label: 'Closed', tone: 'bg-canvas text-muted' },
  new: { label: 'New', tone: 'bg-brand-50 text-brand-700' },
  shortlisted: { label: 'Shortlisted', tone: 'bg-amber-50 text-amber-700' },
  hired: { label: 'Hired', tone: 'bg-mint-50 text-mint-600' },
  declined: { label: 'Declined', tone: 'bg-canvas text-muted' },
  active: { label: 'Active', tone: 'bg-mint-50 text-mint-600' },
  paused: { label: 'Paused', tone: 'bg-canvas text-muted' },
  processing: { label: 'Processing', tone: 'bg-amber-50 text-amber-700' },
  paid: { label: 'Paid', tone: 'bg-mint-50 text-mint-600' },
  applied: { label: 'Quote sent', tone: 'bg-brand-50 text-brand-700' },
}
// Admin back-office states (checked first when set="admin").
const admin = {
  pending: { label: 'Pending', tone: 'bg-amber-50 text-amber-700' },
  success: extra.success,
  failed: extra.failed,
  held: extra.held,
  released: { label: 'Released', tone: 'bg-mint-50 text-mint-600' },
  refunded: { label: 'Refunded', tone: 'bg-canvas text-ink-soft' },
  disputed: { label: 'Disputed', tone: 'bg-rose-50 text-rose-600' },
  active: extra.active,
  suspended: { label: 'Suspended', tone: 'bg-rose-50 text-rose-600' },
  verified: { label: 'Verified', tone: 'bg-mint-50 text-mint-600' },
  rejected: { label: 'Rejected', tone: 'bg-rose-50 text-rose-600' },
  approved: { label: 'Approved', tone: 'bg-mint-50 text-mint-600' },
  none: { label: 'Not verified', tone: 'bg-canvas text-muted' },
  invited: { label: 'Invite sent', tone: 'bg-brand-50 text-brand-700' },
  open: { label: 'Open', tone: 'bg-amber-50 text-amber-700' },
  resolved: { label: 'Resolved', tone: 'bg-canvas text-ink-soft' },
  hidden: { label: 'Hidden', tone: 'bg-canvas text-muted' },
  removed: { label: 'Removed', tone: 'bg-rose-50 text-rose-600' },
  featured: { label: 'Featured', tone: 'bg-brand-50 text-brand-700' },
  high: { label: 'High', tone: 'bg-rose-50 text-rose-600' },
  medium: { label: 'Medium', tone: 'bg-amber-50 text-amber-700' },
  low: { label: 'Low', tone: 'bg-canvas text-ink-soft' },
}
const s = computed(() => (props.set === 'admin' ? admin[props.status] : null) ?? (props.set === 'job' ? JOB_STATUSES[props.status] : BOOKING_STATUSES[props.status]) ?? extra[props.status] ?? { label: props.status, tone: 'bg-canvas text-muted' })
</script>

<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap" :class="s.tone">
    <span class="size-1.5 rounded-full bg-current" />{{ s.label }}
  </span>
</template>
