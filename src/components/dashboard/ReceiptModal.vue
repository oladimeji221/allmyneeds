<script setup>
import { computed } from 'vue'
import { CheckCircle2, XCircle, Lock, Download, Flag, Copy } from 'lucide-vue-next'
import { naira } from '@/lib/format'
import { TX_META } from './txMeta'
import AppModal from './AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'

const open = defineModel({ type: Boolean })
const props = defineProps({ tx: Object })
const state = computed(() => ({
  success: { icon: CheckCircle2, text: 'Successful', tone: 'text-mint-500' },
  failed: { icon: XCircle, text: 'Failed · refunded', tone: 'text-rose-500' },
  held: { icon: Lock, text: 'Held in escrow', tone: 'text-brand-500' },
}[props.tx?.status]))
const rows = computed(() => props.tx && [
  ['Type', TX_META[props.tx.type].label],
  ['Details', props.tx.meta],
  ...(props.tx.token ? [['Token', props.tx.token]] : []),
  ['Payment method', props.tx.type === 'fund' ? 'Card / transfer' : 'Wallet'],
  ['Date', new Date(props.tx.date).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })],
  ['Reference', props.tx.id],
])
const copy = (v) => navigator.clipboard?.writeText(v)
const print = () => window.print()
</script>

<template>
  <AppModal v-model="open" size="sm">
    <div v-if="tx" class="p-6">
      <div class="text-center">
        <component :is="state.icon" class="mx-auto size-12" :class="state.tone" />
        <p class="mt-3 text-sm font-medium" :class="state.tone">{{ state.text }}</p>
        <p class="mt-1 text-3xl font-extrabold tabular">{{ naira(Math.abs(tx.amount)) }}</p>
        <p class="mt-1 text-sm text-ink-soft">{{ tx.title }}</p>
      </div>
      <div class="relative my-6 border-t border-dashed border-line">
        <span class="absolute -top-3 -left-9 size-6 rounded-full bg-ink/50" /><span class="absolute -top-3 -right-9 size-6 rounded-full bg-ink/50" />
      </div>
      <dl class="space-y-3 text-sm">
        <div v-for="[k, v] in rows" :key="k" class="flex items-start justify-between gap-4">
          <dt class="text-muted">{{ k }}</dt>
          <dd class="flex items-center gap-1.5 text-right font-medium break-all" :class="k === 'Token' && 'font-mono text-base tracking-wider text-brand-700'">
            {{ v }}<button v-if="k === 'Reference' || k === 'Token'" class="text-muted hover:text-brand-600" :aria-label="`Copy ${k}`" @click="copy(v)"><Copy class="size-3.5" /></button>
          </dd>
        </div>
      </dl>
      <div class="mt-6 grid grid-cols-2 gap-2">
        <AppButton variant="secondary" size="sm" @click="print"><Download class="size-4" /> Receipt</AppButton>
        <AppButton variant="secondary" size="sm" to="/contact"><Flag class="size-4" /> Report issue</AppButton>
      </div>
    </div>
  </AppModal>
</template>
