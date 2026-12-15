<script setup>
import { reactive, ref } from 'vue'
import { Mail, Phone, MapPin, MessageCircle, Clock, CheckCircle2, Loader2 } from 'lucide-vue-next'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'

const topics = ['A booking or job', 'Payments & wallet', 'Bills payment', 'My account', 'Report a user', 'Something else']
const form = reactive({ topic: topics[0], name: '', email: '', message: '' })
const status = ref('idle')

async function submit() {
  status.value = 'sending'
  // TODO(phase: API): POST /api/contact
  await new Promise((r) => setTimeout(r, 800))
  status.value = 'sent'
}
</script>

<template>
  <PageHero title="Get in touch" subtitle="Questions about a booking, payment or your account? Our team replies within a few hours." :crumbs="[{ label: 'Contact us' }]" />

  <div class="container-x grid gap-8 py-10 lg:grid-cols-[1fr_1.5fr]">
    <div class="space-y-4">
      <a v-for="c in [
        { i: MessageCircle, t: 'Chat on WhatsApp', d: '+234 800 000 0000', h: 'https://wa.me/2348000000000' },
        { i: Mail, t: 'Email us', d: 'info@allmyneeds.com', h: 'mailto:info@allmyneeds.com' },
        { i: Phone, t: 'Call support', d: '+234 800 000 0000', h: 'tel:+2348000000000' },
      ]" :key="c.t" :href="c.h" class="card flex items-center gap-4 p-5 hover:border-brand-200">
        <span class="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-600"><component :is="c.i" class="size-5" /></span>
        <span><span class="block font-semibold">{{ c.t }}</span><span class="block text-sm text-ink-soft">{{ c.d }}</span></span>
      </a>
      <div class="card space-y-3 p-5 text-sm text-ink-soft">
        <p class="flex gap-3"><MapPin class="size-5 shrink-0 text-brand-600" /> Lagos, Nigeria</p>
        <p class="flex gap-3"><Clock class="size-5 shrink-0 text-brand-600" /> Mon – Sat, 8:00am – 8:00pm WAT</p>
      </div>
    </div>

    <div class="card p-6 sm:p-8">
      <div v-if="status === 'sent'" class="flex flex-col items-center py-10 text-center">
        <CheckCircle2 class="size-12 text-mint-500" />
        <h2 class="mt-4 text-xl font-bold">Message received</h2>
        <p class="mt-1 text-ink-soft">We’ll reply to {{ form.email }} shortly.</p>
      </div>
      <form v-else class="space-y-5" @submit.prevent="submit">
        <div>
          <span class="label">What’s this about?</span>
          <div class="flex flex-wrap gap-2">
            <button v-for="t in topics" :key="t" type="button" class="chip" :class="form.topic === t && 'chip-active'" @click="form.topic = t">{{ t }}</button>
          </div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="label" for="c-name">Full name</label><input id="c-name" v-model="form.name" required class="input" /></div>
          <div><label class="label" for="c-email">Email</label><input id="c-email" v-model="form.email" type="email" required class="input" /></div>
        </div>
        <div><label class="label" for="c-msg">Message</label><textarea id="c-msg" v-model="form.message" required rows="6" class="input" placeholder="Include any booking or transaction reference so we can help faster." /></div>
        <AppButton type="submit" size="lg" :disabled="status === 'sending'"><Loader2 v-if="status === 'sending'" class="size-4 animate-spin" /> Send message</AppButton>
      </form>
    </div>
  </div>
</template>
