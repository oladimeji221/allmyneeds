<script setup>
import { computed } from 'vue'
import { CheckCircle2, Clock, Calendar, MapPin, Lock, ArrowRight, Info } from 'lucide-vue-next'
import { gigById, artisanById, categoryBySlug } from '@/data/catalog'
import { naira, timeAgo, cdn } from '@/lib/format'
import PageHero from '@/components/ui/PageHero.vue'
import AppButton from '@/components/ui/AppButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import StarRating from '@/components/ui/StarRating.vue'
import NotFoundPage from './NotFoundPage.vue'

const props = defineProps({ id: String })
const gig = computed(() => gigById(props.id))
const artisan = computed(() => gig.value && artisanById(gig.value.artisanId))
const category = computed(() => gig.value && categoryBySlug(gig.value.category))
</script>

<template>
  <NotFoundPage v-if="!gig" />
  <div v-else>
    <PageHero :title="gig.title" :subtitle="gig.summary" :crumbs="[{ label: 'Hire artisans', to: '/artisans' }, { label: category.name, to: { name: 'artisans', query: { category: category.slug } } }, { label: 'Service' }]" />

    <div class="container-x grid gap-8 py-8 lg:grid-cols-[1fr_360px]">
      <div class="space-y-6">
        <img v-if="artisan.cover" :src="cdn(artisan.cover, 1200)" :alt="gig.title" class="aspect-[16/8] w-full rounded-2xl object-cover" />

        <section class="card p-6">
          <h2 class="font-semibold">About this service</h2>
          <p class="mt-3 leading-relaxed text-ink-soft">{{ gig.description }}</p>
          <div class="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <h3 class="text-sm font-semibold">What’s included</h3>
              <ul class="mt-3 space-y-2 text-sm text-ink-soft">
                <li v-for="i in gig.includes" :key="i" class="flex gap-2"><CheckCircle2 class="mt-0.5 size-4 shrink-0 text-mint-500" />{{ i }}</li>
              </ul>
            </div>
            <div>
              <h3 class="text-sm font-semibold">What I need from you</h3>
              <ul class="mt-3 space-y-2 text-sm text-ink-soft">
                <li v-for="i in gig.requirements" :key="i" class="flex gap-2"><Info class="mt-0.5 size-4 shrink-0 text-brand-500" />{{ i }}</li>
              </ul>
            </div>
          </div>
        </section>

        <RouterLink :to="{ name: 'artisan', params: { id: artisan.id } }" class="card flex items-center gap-4 p-5 hover:border-brand-200">
          <UserAvatar :name="artisan.name" size="lg" :verified="artisan.verified" />
          <div class="flex-1">
            <p class="font-semibold">{{ artisan.name }}</p>
            <p class="text-sm text-ink-soft">{{ artisan.title }}</p>
            <StarRating :rating="artisan.rating" :reviews="artisan.reviews" class="mt-1" />
          </div>
          <span class="inline-flex items-center gap-1 text-sm font-semibold text-brand-600">View profile <ArrowRight class="size-4" /></span>
        </RouterLink>
      </div>

      <aside>
        <div class="card sticky top-28 p-6">
          <p class="text-sm text-muted">Starting at</p>
          <p class="text-3xl font-extrabold tabular">{{ naira(gig.price) }}</p>
          <dl class="mt-5 space-y-3 text-sm">
            <div class="flex justify-between"><dt class="flex items-center gap-2 text-muted"><Clock class="size-4" />Delivery</dt><dd class="font-medium">~{{ gig.deliveryDays }} days</dd></div>
            <div class="flex justify-between"><dt class="flex items-center gap-2 text-muted"><MapPin class="size-4" />Location</dt><dd class="font-medium">{{ artisan.city }}, {{ artisan.state }}</dd></div>
            <div class="flex justify-between"><dt class="flex items-center gap-2 text-muted"><Calendar class="size-4" />Listed</dt><dd class="font-medium">{{ timeAgo(gig.posted) }}</dd></div>
          </dl>
          <div class="mt-6 grid gap-2">
            <AppButton to="/login" size="lg" block>Request a quote</AppButton>
            <AppButton :to="{ name: 'artisan', params: { id: artisan.id } }" variant="secondary" size="lg" block>View profile</AppButton>
          </div>
          <p class="mt-4 flex items-start gap-2 text-xs text-muted"><Lock class="mt-0.5 size-3.5 shrink-0 text-mint-500" /> Any advance is held in escrow and released in milestones you approve.</p>
        </div>
      </aside>
    </div>
  </div>
</template>
