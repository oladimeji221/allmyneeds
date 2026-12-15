<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, X, ChevronDown, Phone, Heart, ArrowRight, ShieldCheck, BadgeCheck } from 'lucide-vue-next'
import { CATEGORIES, LOGO } from '@/data/catalog'
import { cdn } from '@/lib/format'
import { useSavedStore } from '@/stores/saved'
import { useAuthStore } from '@/stores/auth'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'

const route = useRoute()
const saved = useSavedStore()
const auth = useAuthStore()
const home = { user: '/dashboard', artisan: '/artisan', admin: '/admin' }
const mobileOpen = ref(false)
const megaOpen = ref(false)
watch(() => route.fullPath, () => { mobileOpen.value = false; megaOpen.value = false })

const nav = [
  { label: 'Find jobs', to: '/jobs' },
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'How it works', to: '/how-it-works' },
]
</script>

<template>
  <header class="sticky top-0 z-40">
    <!-- Utility bar -->
    <div class="hidden bg-brand-900 text-xs text-brand-100 md:block">
      <div class="container-x flex h-9 items-center justify-between">
        <div class="flex items-center gap-5">
          <RouterLink to="/how-it-works" class="inline-flex items-center gap-1.5 hover:text-white"><ShieldCheck class="size-3.5 text-mint-500" /> <span class="font-medium text-white">Every payment protected by escrow</span></RouterLink>
          <span class="inline-flex items-center gap-1.5"><BadgeCheck class="size-3.5 text-brand-300" /> ID-verified artisans</span>
        </div>
        <div class="flex items-center gap-5">
          <a href="tel:+2348000000000" class="inline-flex items-center gap-1.5 hover:text-white"><Phone class="size-3.5" /> Support</a>
          <RouterLink to="/contact" class="hover:text-white">Help centre</RouterLink>
        </div>
      </div>
    </div>

    <!-- Main bar -->
    <div class="border-b border-line bg-white">
      <div class="container-x flex h-16 items-center gap-6">
        <RouterLink to="/" class="flex shrink-0 items-center" aria-label="AllMyNeeds home">
          <img :src="cdn(LOGO, 300)" alt="" class="h-9 w-auto" />
          <span class="ml-2 text-lg font-extrabold tracking-tight">AllMy<span class="text-brand-600">Needs</span></span>
        </RouterLink>

        <nav class="hidden items-center gap-1 lg:flex">
          <div class="relative" @mouseenter="megaOpen = true" @mouseleave="megaOpen = false">
            <RouterLink to="/artisans" class="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:text-brand-700" active-class="text-brand-700">
              Hire artisans <ChevronDown class="size-4 transition" :class="megaOpen && 'rotate-180'" />
            </RouterLink>
            <Transition name="fade">
              <div v-if="megaOpen" class="absolute top-full left-0 w-[560px] pt-2">
                <div class="card grid grid-cols-2 gap-1 p-3 shadow-lift">
                  <RouterLink
                    v-for="c in CATEGORIES.slice(0, 10)" :key="c.slug"
                    :to="{ name: 'artisans', query: { category: c.slug } }"
                    class="group flex items-center gap-3 rounded-xl p-2.5 hover:bg-canvas"
                  >
                    <span class="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white">
                      <CategoryIcon :name="c.icon" class="size-4.5" />
                    </span>
                    <span>
                      <span class="block text-sm font-semibold">{{ c.name }}</span>
                      <span class="block text-xs text-muted">{{ c.count.toLocaleString() }} pros</span>
                    </span>
                  </RouterLink>
                  <RouterLink to="/artisans" class="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-canvas px-4 py-3 text-sm font-semibold text-brand-700">
                    Browse all categories <ArrowRight class="size-4" />
                  </RouterLink>
                </div>
              </div>
            </Transition>
          </div>
          <RouterLink v-for="n in nav" :key="n.to" :to="n.to" class="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft hover:text-brand-700" active-class="!text-brand-700">
            {{ n.label }}
          </RouterLink>
        </nav>

        <div class="ml-auto flex items-center gap-2">
          <RouterLink to="/dashboard/saved" class="relative hidden size-10 place-items-center rounded-xl text-ink-soft hover:bg-canvas sm:grid" aria-label="Saved items">
            <Heart class="size-5" />
            <span v-if="saved.items.length" class="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">{{ saved.items.length }}</span>
          </RouterLink>
          <template v-if="auth.isAuthenticated">
            <RouterLink :to="home[auth.role]" class="hidden items-center gap-2 rounded-xl py-1 pr-3 pl-1 hover:bg-canvas sm:flex">
              <UserAvatar :name="auth.user.name" size="sm" :verified="auth.user.verified" />
              <span class="text-sm font-semibold">Dashboard</span>
            </RouterLink>
          </template>
          <template v-else>
            <RouterLink to="/login" class="hidden px-3 text-sm font-semibold text-ink hover:text-brand-700 sm:block">Log in</RouterLink>
            <AppButton to="/post-job" size="sm" class="hidden sm:inline-flex">Post a job</AppButton>
          </template>
          <button class="grid size-10 place-items-center rounded-xl hover:bg-canvas lg:hidden" aria-label="Open menu" @click="mobileOpen = true">
            <Menu class="size-5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile drawer -->
    <Teleport to="body">
      <Transition enter-from-class="opacity-0" leave-to-class="opacity-0" enter-active-class="transition" leave-active-class="transition">
        <div v-if="mobileOpen" class="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm lg:hidden" @click.self="mobileOpen = false">
          <aside class="ml-auto flex h-full w-80 max-w-[85%] flex-col bg-white p-5">
            <div class="mb-6 flex items-center justify-between">
              <img :src="cdn(LOGO, 300)" alt="AllMyNeeds" class="h-8" />
              <button class="grid size-9 place-items-center rounded-lg hover:bg-canvas" aria-label="Close menu" @click="mobileOpen = false"><X class="size-5" /></button>
            </div>
            <nav class="flex flex-col gap-1 text-[15px] font-medium">
              <RouterLink to="/" class="rounded-lg px-3 py-2.5 hover:bg-canvas">Home</RouterLink>
              <RouterLink to="/artisans" class="rounded-lg px-3 py-2.5 hover:bg-canvas">Hire artisans</RouterLink>
              <RouterLink v-for="n in nav" :key="n.to" :to="n.to" class="rounded-lg px-3 py-2.5 hover:bg-canvas">{{ n.label }}</RouterLink>
              <RouterLink to="/bills" class="rounded-lg px-3 py-2.5 hover:bg-canvas">Pay bills</RouterLink>
              <RouterLink to="/contact" class="rounded-lg px-3 py-2.5 hover:bg-canvas">Contact</RouterLink>
            </nav>
            <div class="mt-auto grid gap-2">
              <AppButton to="/post-job" block>Post a job</AppButton>
              <AppButton v-if="auth.isAuthenticated" :to="home[auth.role]" variant="secondary" block>My dashboard</AppButton>
              <AppButton v-else to="/login" variant="secondary" block>Log in</AppButton>
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>
  </header>
</template>
