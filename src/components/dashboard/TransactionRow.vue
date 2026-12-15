<script setup>
import { naira } from '@/lib/format'
import { TX_META } from './txMeta'
defineProps({ tx: Object })
defineEmits(['open'])
const fmt = (iso) => new Date(iso).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
</script>

<template>
  <button class="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-canvas" @click="$emit('open', tx)">
    <span class="grid size-10 shrink-0 place-items-center rounded-xl" :class="TX_META[tx.type].tone"><component :is="TX_META[tx.type].icon" class="size-[18px]" /></span>
    <span class="min-w-0 flex-1">
      <span class="block truncate text-sm font-medium">{{ tx.title }}</span>
      <span class="block truncate text-xs text-muted">{{ tx.meta }} · {{ fmt(tx.date) }}</span>
    </span>
    <span class="text-right">
      <span class="block text-sm font-semibold tabular" :class="tx.status === 'failed' ? 'text-muted line-through' : tx.amount > 0 ? 'text-mint-600' : 'text-ink'">{{ tx.amount > 0 ? '+' : '−' }}{{ naira(Math.abs(tx.amount)) }}</span>
      <span v-if="tx.status !== 'success'" class="block text-[11px] font-medium" :class="tx.status === 'failed' ? 'text-rose-600' : 'text-brand-600'">{{ tx.status === 'failed' ? 'Failed' : 'In escrow' }}</span>
    </span>
  </button>
</template>
