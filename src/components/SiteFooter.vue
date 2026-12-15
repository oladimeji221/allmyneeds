<script setup>
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, Linkedin, ShieldCheck, Lock } from 'lucide-vue-next'
import { CATEGORIES, LOGO } from '@/data/catalog'
import { cdn } from '@/lib/format'

const columns = [
  { title: 'For clients', links: [['Hire an artisan', '/artisans'], ['Post a job', '/post-job'], ['Marketplace', '/marketplace'], ['Pay bills', '/bills']] },
  { title: 'For artisans', links: [['Find jobs', '/jobs'], ['Create an account', '/register'], ['How it works', '/how-it-works']] },
  { title: 'Company', links: [['About us', '/how-it-works'], ['Contact us', '/contact'], ['Terms & conditions', '/contact'], ['Privacy policy', '/contact']] },
]
</script>

<template>
  <footer class="mt-24 bg-brand-900 text-brand-100">
    <div class="container-x grid gap-10 py-14 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.2fr]">
      <div>
        <div class="flex items-center gap-2.5"><span class="inline-flex rounded-xl bg-white p-1.5"><img :src="cdn(LOGO, 200)" alt="" class="h-7" /></span><span class="text-lg font-extrabold text-white">AllMyNeeds</span></div>
        <p class="mt-4 max-w-xs text-sm leading-relaxed text-brand-200">
          One place to hire trusted artisans, find work, buy and sell, and pay everyday bills, built for Nigeria.
        </p>
        <div class="mt-5 flex gap-2">
          <a v-for="(Icon, i) in [Facebook, Instagram, Twitter, Linkedin]" :key="i" href="#" class="grid size-9 place-items-center rounded-lg bg-white/5 hover:bg-white/15" aria-label="Social link">
            <component :is="Icon" class="size-4" />
          </a>
        </div>
      </div>

      <div v-for="col in columns" :key="col.title">
        <h3 class="text-sm font-semibold text-white">{{ col.title }}</h3>
        <ul class="mt-4 space-y-2.5 text-sm">
          <li v-for="[label, to] in col.links" :key="label"><RouterLink :to="to" class="text-brand-200 hover:text-white">{{ label }}</RouterLink></li>
        </ul>
      </div>

      <div>
        <h3 class="text-sm font-semibold text-white">Get in touch</h3>
        <ul class="mt-4 space-y-3 text-sm text-brand-200">
          <li class="flex gap-2.5"><Mail class="mt-0.5 size-4 shrink-0" /> info@allmyneeds.com</li>
          <li class="flex gap-2.5"><Phone class="mt-0.5 size-4 shrink-0" /> +234 800 000 0000</li>
          <li class="flex gap-2.5"><MapPin class="mt-0.5 size-4 shrink-0" /> Lagos, Nigeria</li>
        </ul>
      </div>
    </div>

    <div class="border-t border-white/10">
      <div class="container-x flex flex-wrap gap-x-5 gap-y-2 py-5 text-xs text-brand-300">
        <span class="text-brand-200">Popular:</span>
        <RouterLink v-for="c in CATEGORIES.slice(0, 8)" :key="c.slug" :to="{ name: 'artisans', query: { category: c.slug } }" class="hover:text-white">{{ c.name }}</RouterLink>
      </div>
    </div>

    <div class="border-t border-white/10">
      <div class="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-brand-300 sm:flex-row">
        <p>© {{ new Date().getFullYear() }} AllMyNeeds. All rights reserved.</p>
        <p class="flex items-center gap-4">
          <span class="inline-flex items-center gap-1.5"><Lock class="size-3.5" /> Secure payments</span>
          <span class="inline-flex items-center gap-1.5"><ShieldCheck class="size-3.5" /> Verified artisans</span>
        </p>
      </div>
    </div>
  </footer>
</template>
