<script setup>
import { ref, watch } from 'vue'
import AppModal from '@/components/dashboard/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'

/**
 * Confirm a sensitive action, optionally asking why. The reason is written to the audit log
 * and (where relevant) shown to the affected user.
 * `action(reason)` is awaited; the modal shows its error, or closes when it resolves.
 */
const open = defineModel({ type: Boolean })
const props = defineProps({
  title: String,
  description: String,
  confirmLabel: { type: String, default: 'Confirm' },
  danger: Boolean,
  presets: { type: Array, default: () => [] },
  requireReason: { type: Boolean, default: true },
  placeholder: { type: String, default: 'Add a short note for the audit log' },
  action: { type: Function, required: true },
})
const reason = ref('')
const busy = ref(false)
const error = ref('')
watch(open, (v) => { if (v) { reason.value = ''; error.value = '' } })

async function submit() {
  if (props.requireReason && reason.value.trim().length < 3) { error.value = 'Please give a reason.'; return }
  busy.value = true; error.value = ''
  try { await props.action(reason.value.trim()); open.value = false } catch (e) { error.value = e.message } finally { busy.value = false }
}
</script>

<template>
  <AppModal v-model="open" :title="title" size="sm">
    <form class="p-5" @submit.prevent="submit">
      <p v-if="description" class="text-sm text-ink-soft">{{ description }}</p>
      <slot />
      <div v-if="presets.length" class="mt-4 flex flex-wrap gap-1.5">
        <button v-for="p in presets" :key="p" type="button" class="chip" :class="reason === p && 'chip-active'" @click="reason = p">{{ p }}</button>
      </div>
      <label class="label mt-4" for="reason-note">{{ requireReason ? 'Reason' : 'Note (optional)' }}</label>
      <textarea id="reason-note" v-model="reason" rows="3" class="input mt-1.5 resize-none" :placeholder="placeholder" />
      <p v-if="error" class="mt-2 text-sm text-rose-600" role="alert">{{ error }}</p>
      <div class="mt-5 flex justify-end gap-2">
        <AppButton type="button" variant="ghost" @click="open = false">Cancel</AppButton>
        <button type="submit" class="h-11 rounded-xl px-5 text-sm font-semibold text-white transition disabled:opacity-60" :class="danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-brand-600 hover:bg-brand-700'" :disabled="busy">
          {{ busy ? 'Working…' : confirmLabel }}
        </button>
      </div>
    </form>
  </AppModal>
</template>
