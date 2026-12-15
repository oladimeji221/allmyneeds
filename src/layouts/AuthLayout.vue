<script setup>
import { ShieldCheck, Lock, Star, BadgeCheck } from 'lucide-vue-next'
import { LOGO } from '@/data/catalog'
import { cdn } from '@/lib/format'
import UserAvatar from '@/components/ui/UserAvatar.vue'
</script>

<template>
  <div class="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)] xl:grid-cols-[1fr_640px]">
    <div class="flex flex-col bg-white">
      <header class="flex items-center justify-between px-6 py-5 sm:px-10">
        <RouterLink to="/" class="flex items-center gap-2">
          <img :src="cdn(LOGO, 200)" alt="" class="h-8" />
          <span class="text-lg font-extrabold tracking-tight">AllMy<span class="text-brand-600">Needs</span></span>
        </RouterLink>
        <RouterLink to="/" class="text-sm font-medium text-ink-soft hover:text-brand-700">← Back to site</RouterLink>
      </header>
      <main class="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
        <div class="w-full max-w-md">
          <RouterView v-slot="{ Component }">
            <Transition name="fade" mode="out-in"><component :is="Component" /></Transition>
          </RouterView>
        </div>
      </main>
      <footer class="px-6 py-5 text-center text-xs text-muted sm:px-10">
        © {{ new Date().getFullYear() }} AllMyNeeds ·
        <RouterLink to="/contact" class="hover:text-ink">Terms</RouterLink> ·
        <RouterLink to="/contact" class="hover:text-ink">Privacy</RouterLink>
      </footer>
    </div>

    <!-- Brand panel -->
    <aside class="relative hidden overflow-hidden bg-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div class="pointer-events-none absolute -top-32 -right-32 size-[28rem] rounded-full bg-[radial-gradient(closest-side,var(--color-brand-500),transparent)] opacity-80" />
      <div class="pointer-events-none absolute -bottom-40 -left-20 size-96 rounded-full bg-[radial-gradient(closest-side,var(--color-mint-500),transparent)] opacity-40" />

      <div class="relative">
        <p class="text-xs font-semibold tracking-[0.14em] text-brand-300 uppercase">Built for Nigeria</p>
        <h2 class="mt-3 max-w-sm text-3xl font-bold tracking-tight text-balance">Everything you need, from people you can trust.</h2>
        <ul class="mt-8 space-y-4 text-sm text-brand-100">
          <li class="flex gap-3"><ShieldCheck class="size-5 shrink-0 text-brand-300" /> ID-verified artisans with real reviews</li>
          <li class="flex gap-3"><Lock class="size-5 shrink-0 text-brand-300" /> Escrow: money moves only when you approve</li>
          <li class="flex gap-3"><BadgeCheck class="size-5 shrink-0 text-brand-300" /> Instant airtime, data, power &amp; TV top-ups</li>
        </ul>
      </div>

      <figure class="relative rounded-2xl border border-white/10 bg-white/5 p-6">
        <div class="flex gap-0.5"><Star v-for="i in 5" :key="i" class="size-4 fill-sun-400 text-sun-400" /></div>
        <blockquote class="mt-3 text-[15px] leading-relaxed">“I’ve doubled my monthly jobs since joining. Clients pay on time because the money is already secured.”</blockquote>
        <figcaption class="mt-5 flex items-center gap-3">
          <UserAvatar name="Ibrahim Musa" size="sm" verified />
          <span class="text-sm"><span class="block font-semibold">Ibrahim Musa</span><span class="text-brand-300">Electrician, Kano</span></span>
        </figcaption>
      </figure>
    </aside>
  </div>
</template>
