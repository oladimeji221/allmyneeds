<script setup>
import { ref } from 'vue'
import { Search, MessageCircle, Lock, CheckCircle2, UserPlus, BadgeCheck, Briefcase, Banknote, ChevronDown, ShieldCheck, Smartphone } from 'lucide-vue-next'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'

const audience = ref('clients')
const flows = {
  clients: [
    { icon: Search, title: 'Search or post', text: 'Browse verified artisans by skill and location, or post a job and let them come to you.' },
    { icon: MessageCircle, title: 'Chat & agree', text: 'Compare quotes, reviews and portfolios. Agree on scope, price and timing in chat.' },
    { icon: Lock, title: 'Pay into escrow', text: 'Fund the job. Your money is held by AllMyNeeds, not the artisan, until the job is done.' },
    { icon: CheckCircle2, title: 'Approve & review', text: 'Happy with the work? Release payment and leave a review to help others.' },
  ],
  artisans: [
    { icon: UserPlus, title: 'Create your profile', text: 'Add your skills, service area, prices and photos of past work.' },
    { icon: BadgeCheck, title: 'Get verified', text: 'Upload a valid ID to earn the verified badge and rank higher in search.' },
    { icon: Briefcase, title: 'Win jobs', text: 'Apply to jobs, or get booked directly from your profile and service listings.' },
    { icon: Banknote, title: 'Get paid', text: 'Payment is secured before you start. Withdraw to any Nigerian bank account.' },
  ],
}

const faqs = [
  { q: 'How does escrow protect me?', a: 'When you book an artisan, your payment goes into a secure AllMyNeeds account. The artisan can see that the money is secured, but it is only released once you confirm the job is complete. If there is a dispute, our team reviews the evidence and resolves it.' },
  { q: 'How are artisans verified?', a: 'Artisans upload a government-issued ID (NIN, driver’s licence or international passport), which we check before showing the verified badge. Reviews can only be left by clients who completed a paid job.' },
  { q: 'What does it cost?', a: 'Posting jobs and browsing is free for clients. Artisans pay a small service fee on completed jobs. Bills payments have no extra charge and earn cashback.' },
  { q: 'Can I pay bills without hiring anyone?', a: 'Yes. Once you have an account you can buy airtime and data, pay electricity bills and renew TV subscriptions straight from your wallet.' },
]
const openFaq = ref(0)
</script>

<template>
  <PageHero title="How AllMyNeeds works" subtitle="Simple for clients, fair for artisans, and every payment is protected." :crumbs="[{ label: 'How it works' }]" />

  <section class="container-x py-14">
    <div class="mx-auto flex w-fit rounded-xl bg-white p-1 shadow-card">
      <button v-for="a in [['clients', 'I need help'], ['artisans', 'I’m an artisan']]" :key="a[0]" class="rounded-lg px-5 py-2 text-sm font-semibold transition" :class="audience === a[0] ? 'bg-brand-600 text-white' : 'text-ink-soft'" @click="audience = a[0]">{{ a[1] }}</button>
    </div>
    <ol class="relative mt-12 grid gap-6 md:grid-cols-4">
      <div class="absolute top-7 right-[12%] left-[12%] hidden h-0.5 bg-gradient-to-r from-brand-200 via-brand-400 to-brand-200 md:block" />
      <li v-for="(s, i) in flows[audience]" :key="s.title" class="relative text-center">
        <span class="relative mx-auto grid size-14 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/30 ring-8 ring-canvas"><component :is="s.icon" class="size-6" /></span>
        <p class="mt-5 text-xs font-bold text-brand-600">STEP {{ i + 1 }}</p>
        <h3 class="mt-1 font-semibold">{{ s.title }}</h3>
        <p class="mx-auto mt-2 max-w-60 text-sm text-ink-soft">{{ s.text }}</p>
      </li>
    </ol>
    <div class="mt-12 text-center">
      <AppButton :to="audience === 'clients' ? '/artisans' : '/register'" size="lg">{{ audience === 'clients' ? 'Find an artisan' : 'Create your artisan profile' }}</AppButton>
    </div>
  </section>

  <section class="container-x grid gap-5 md:grid-cols-3">
    <div v-for="f in [
      { i: ShieldCheck, t: 'Verified people', d: 'ID checks and real reviews from paying clients.' },
      { i: Lock, t: 'Escrow payments', d: 'Money only moves when the work is approved.' },
      { i: Smartphone, t: 'Bills in seconds', d: 'Airtime, data, power and TV from one wallet.' },
    ]" :key="f.t" class="card p-6">
      <span class="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><component :is="f.i" class="size-5" /></span>
      <h3 class="mt-4 font-semibold">{{ f.t }}</h3>
      <p class="mt-1 text-sm text-ink-soft">{{ f.d }}</p>
    </div>
  </section>

  <section class="container-x max-w-3xl pt-20">
    <h2 class="text-center text-2xl font-bold tracking-tight">Frequently asked questions</h2>
    <div class="card mt-8 divide-y divide-line">
      <div v-for="(f, i) in faqs" :key="f.q">
        <button class="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-semibold" :aria-expanded="openFaq === i" @click="openFaq = openFaq === i ? -1 : i">
          {{ f.q }} <ChevronDown class="size-5 shrink-0 text-muted transition" :class="openFaq === i && 'rotate-180'" />
        </button>
        <p v-show="openFaq === i" class="px-6 pb-5 text-sm leading-relaxed text-ink-soft">{{ f.a }}</p>
      </div>
    </div>
  </section>
</template>
