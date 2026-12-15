<script setup>
import { computed } from 'vue'
import { MapPin, Clock, MessageCircle, Phone, ShieldAlert, Tag, Megaphone } from 'lucide-vue-next'
import { listingById, LISTINGS, LISTING_CATEGORIES } from '@/data/catalog'
import { naira, timeAgo, cdn } from '@/lib/format'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import SaveButton from '@/components/ui/SaveButton.vue'
import ListingCard from '@/components/ListingCard.vue'
import NotFoundPage from './NotFoundPage.vue'

const props = defineProps({ id: String })
const listing = computed(() => listingById(props.id))
const category = computed(() => LISTING_CATEGORIES.find((c) => c.slug === listing.value?.category))
const more = computed(() => LISTINGS.filter((l) => l.id !== props.id).slice(0, 4))
</script>

<template>
  <NotFoundPage v-if="!listing" />
  <div v-else>
    <PageHero :title="listing.title" :crumbs="[{ label: 'Marketplace', to: '/marketplace' }, { label: category?.name ?? 'Listing' }]" />

    <div class="container-x grid gap-8 py-8 lg:grid-cols-[1.3fr_1fr]">
      <div class="relative overflow-hidden rounded-2xl border border-line bg-white">
        <img v-if="listing.image" :src="cdn(listing.image, 1200)" :alt="listing.title" class="aspect-[4/3] w-full object-cover" />
        <div v-else class="grid aspect-[4/3] place-items-center bg-gradient-to-br from-amber-50 to-orange-100 text-amber-600"><Megaphone class="size-20" /></div>
        <SaveButton type="listing" :id="listing.id" class="absolute top-4 right-4" />
      </div>

      <div class="space-y-5">
        <div class="card p-6">
          <div class="flex flex-wrap gap-2">
            <span class="rounded-md px-2 py-1 text-xs font-bold uppercase" :class="listing.kind === 'offer' ? 'bg-brand-50 text-brand-700' : 'bg-amber-100 text-amber-800'">{{ listing.kind === 'offer' ? 'For sale' : 'Wanted' }}</span>
            <span class="inline-flex items-center gap-1 rounded-md bg-canvas px-2 py-1 text-xs font-medium text-ink-soft"><Tag class="size-3" />{{ listing.condition }}</span>
          </div>
          <p class="mt-4 text-sm text-muted">{{ listing.kind === 'want' ? 'Budget' : 'Price' }}</p>
          <p class="text-3xl font-extrabold tabular">{{ naira(listing.price) }}</p>
          <div class="mt-3 flex flex-wrap gap-x-4 text-sm text-muted">
            <span class="inline-flex items-center gap-1"><MapPin class="size-4" />{{ listing.city }}, {{ listing.state }}</span>
            <span class="inline-flex items-center gap-1"><Clock class="size-4" />Posted {{ timeAgo(listing.posted).toLowerCase() }}</span>
          </div>
          <p class="mt-5 leading-relaxed text-ink-soft">{{ listing.description }}</p>
        </div>

        <div class="card p-6">
          <div class="flex items-center gap-3">
            <UserAvatar :name="listing.seller" size="md" />
            <div><p class="font-semibold">{{ listing.seller }}</p><p class="text-xs text-muted">{{ listing.kind === 'offer' ? 'Seller' : 'Buyer' }} on AllMyNeeds</p></div>
          </div>
          <div class="mt-5 grid grid-cols-2 gap-2">
            <AppButton to="/login"><MessageCircle class="size-4" /> Chat now</AppButton>
            <AppButton to="/login" variant="secondary"><Phone class="size-4" /> Show number</AppButton>
          </div>
        </div>

        <div class="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
          <ShieldAlert class="size-5 shrink-0" />
          <p><b>Stay safe:</b> meet in a public place, inspect items before paying, and never send money in advance to someone you haven’t met.</p>
        </div>
      </div>
    </div>

    <section class="container-x pt-8">
      <h2 class="text-xl font-bold tracking-tight">More from the marketplace</h2>
      <div class="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <ListingCard v-for="l in more" :key="l.id" :listing="l" />
      </div>
    </section>
  </div>
</template>
