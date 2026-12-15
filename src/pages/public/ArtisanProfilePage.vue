<script setup>
import { computed, ref } from 'vue'
import {
  MapPin, Clock, Briefcase, Award, Lock, MessageCircle, CalendarCheck, Share2, Flag, CheckCircle2, Wrench, Navigation, Star,
} from 'lucide-vue-next'
import { artisanById, categoryBySlug, ARTISANS, REVIEWS, GIGS } from '@/data/catalog'
import { naira, timeAgo, cdn } from '@/lib/format'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import StarRating from '@/components/ui/StarRating.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SaveButton from '@/components/ui/SaveButton.vue'
import ArtisanCard from '@/components/ArtisanCard.vue'
import NotFoundPage from './NotFoundPage.vue'

const props = defineProps({ id: String })
const artisan = computed(() => artisanById(props.id))
const category = computed(() => artisan.value && categoryBySlug(artisan.value.category))
const reviews = computed(() => REVIEWS.filter((r) => r.artisanId === props.id))
const gigs = computed(() => GIGS.filter((g) => g.artisanId === props.id))
const related = computed(() => ARTISANS.filter((a) => a.id !== props.id && a.category !== artisan.value?.category).slice(0, 3))

const tabs = ['About', 'Services', 'Reviews']
const tab = ref('About')

// Review form (local only until the API exists)
const myRating = ref(0)
const myReview = ref('')
const reviewSent = ref(false)

const breakdown = computed(() =>
  [5, 4, 3, 2, 1].map((s) => ({ s, n: reviews.value.filter((r) => r.rating === s).length })),
)
</script>

<template>
  <NotFoundPage v-if="!artisan" />
  <div v-else>
    <!-- Cover -->
    <div class="relative h-44 overflow-hidden bg-gradient-to-br from-brand-700 to-brand-900 sm:h-56">
      <img v-if="artisan.cover" :src="cdn(artisan.cover, 1600)" alt="" class="size-full object-cover opacity-60" />
      <div class="absolute inset-0 bg-gradient-to-t from-brand-900/70 to-transparent" />
    </div>

    <div class="container-x">
      <div class="grid gap-8 lg:grid-cols-[1fr_360px]">
        <!-- Main column -->
        <div class="min-w-0">
          <div class="card -mt-16 relative p-6">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
              <UserAvatar :name="artisan.name" size="xl" :verified="artisan.verified" class="-mt-14 self-start" />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <h1 class="text-xl font-bold tracking-tight sm:text-2xl">{{ artisan.name }}</h1>
                  <span v-if="artisan.topRated" class="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">Top rated</span>
                </div>
                <p class="text-ink-soft">{{ artisan.title }} · {{ category.name }}</p>
                <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <StarRating :rating="artisan.rating" :reviews="artisan.reviews" />
                  <span class="inline-flex items-center gap-1"><MapPin class="size-4" />{{ artisan.city }}, {{ artisan.state }}</span>
                  <span class="inline-flex items-center gap-1"><Clock class="size-4" />Responds {{ artisan.responseTime }}</span>
                </div>
              </div>
              <div class="absolute top-4 right-4 flex gap-2">
                <SaveButton type="artisan" :id="artisan.id" class="!bg-canvas" />
                <button class="grid size-9 place-items-center rounded-full bg-canvas text-ink-soft hover:text-brand-600" aria-label="Share"><Share2 class="size-4" /></button>
              </div>
            </div>

            <dl class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div v-for="s in [
                { k: 'Jobs completed', v: artisan.jobsDone, i: Briefcase },
                { k: 'Experience', v: artisan.yearsExp + '+ yrs', i: Award },
                { k: 'Service area', v: artisan.serviceRadiusKm ? artisan.serviceRadiusKm + ' km' : 'Remote', i: Navigation },
                { k: 'Member since', v: new Date(artisan.joined).getFullYear(), i: CalendarCheck },
              ]" :key="s.k" class="rounded-xl bg-canvas p-3.5">
                <dt class="flex items-center gap-1.5 text-xs text-muted"><component :is="s.i" class="size-3.5" />{{ s.k }}</dt>
                <dd class="mt-1 text-lg font-bold tabular">{{ s.v }}</dd>
              </div>
            </dl>
          </div>

          <!-- Tabs -->
          <div class="mt-6 flex gap-6 border-b border-line" role="tablist">
            <button v-for="t in tabs" :key="t" role="tab" :aria-selected="tab === t"
              class="-mb-px border-b-2 pb-3 text-sm font-semibold transition"
              :class="tab === t ? 'border-brand-600 text-brand-700' : 'border-transparent text-muted hover:text-ink'"
              @click="tab = t">
              {{ t }}<span v-if="t === 'Reviews'" class="ml-1 text-xs text-muted">({{ artisan.reviews }})</span>
            </button>
          </div>

          <section v-if="tab === 'About'" class="space-y-6 py-6">
            <p class="leading-relaxed text-ink-soft">{{ artisan.bio }}</p>
            <div>
              <h3 class="text-sm font-semibold">Skills</h3>
              <div class="mt-3 flex flex-wrap gap-2">
                <span v-for="s in artisan.skills" :key="s" class="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700">{{ s }}</span>
              </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="card p-4">
                <h3 class="flex items-center gap-2 text-sm font-semibold"><Wrench class="size-4 text-brand-600" /> Tools & equipment</h3>
                <p class="mt-2 text-sm text-ink-soft">{{ artisan.tools }}</p>
              </div>
              <div class="card p-4">
                <h3 class="flex items-center gap-2 text-sm font-semibold"><Award class="size-4 text-brand-600" /> Certifications</h3>
                <ul v-if="artisan.certifications.length" class="mt-2 space-y-1 text-sm text-ink-soft">
                  <li v-for="c in artisan.certifications" :key="c" class="flex gap-1.5"><CheckCircle2 class="mt-0.5 size-4 shrink-0 text-mint-500" />{{ c }}</li>
                </ul>
                <p v-else class="mt-2 text-sm text-muted">None listed yet.</p>
              </div>
            </div>
          </section>

          <section v-else-if="tab === 'Services'" class="grid gap-4 py-6">
            <RouterLink v-for="g in gigs" :key="g.id" :to="{ name: 'gig', params: { id: g.id } }" class="card flex items-center justify-between gap-4 p-5 hover:border-brand-200">
              <div>
                <h3 class="font-semibold">{{ g.title }}</h3>
                <p class="mt-1 text-sm text-ink-soft">{{ g.summary }}</p>
                <p class="mt-2 text-xs text-muted">Delivery in about {{ g.deliveryDays }} days</p>
              </div>
              <p class="shrink-0 text-right text-xs text-muted">From<span class="block text-lg font-bold text-ink tabular">{{ naira(g.price) }}</span></p>
            </RouterLink>
            <div class="card flex items-center justify-between gap-4 p-5">
              <div>
                <h3 class="font-semibold">Hourly work</h3>
                <p class="mt-1 text-sm text-ink-soft">Book {{ artisan.name.split(' ')[0] }} by the hour for smaller jobs and repairs.</p>
              </div>
              <p class="shrink-0 text-lg font-bold tabular">{{ naira(artisan.hourly) }}<span class="text-xs font-medium text-muted">/hr</span></p>
            </div>
          </section>

          <section v-else class="py-6">
            <div class="card grid gap-6 p-5 sm:grid-cols-[180px_1fr]">
              <div class="text-center sm:border-r sm:border-line sm:pr-6">
                <p class="text-5xl font-extrabold tabular">{{ artisan.rating.toFixed(1) }}</p>
                <div class="mt-2 flex justify-center gap-0.5"><Star v-for="i in 5" :key="i" class="size-4" :class="i <= Math.round(artisan.rating) ? 'fill-sun-400 text-sun-400' : 'text-line'" /></div>
                <p class="mt-1 text-xs text-muted">{{ artisan.reviews }} reviews</p>
              </div>
              <div class="grid content-center gap-1.5">
                <div v-for="b in breakdown" :key="b.s" class="flex items-center gap-3 text-xs">
                  <span class="w-3 tabular">{{ b.s }}</span>
                  <div class="h-2 flex-1 overflow-hidden rounded-full bg-canvas"><div class="h-full rounded-full bg-sun-400" :style="{ width: (reviews.length ? (b.n / reviews.length) * 100 : 0) + '%' }" /></div>
                  <span class="w-4 text-right text-muted tabular">{{ b.n }}</span>
                </div>
              </div>
            </div>

            <ul class="mt-4 divide-y divide-line">
              <li v-for="r in reviews" :key="r.id" class="flex gap-4 py-5">
                <UserAvatar :name="r.author" size="sm" />
                <div class="flex-1">
                  <div class="flex items-center justify-between">
                    <p class="text-sm font-semibold">{{ r.author }}</p>
                    <span class="text-xs text-muted">{{ timeAgo(r.date) }}</span>
                  </div>
                  <div class="mt-1 flex gap-0.5"><Star v-for="i in 5" :key="i" class="size-3.5" :class="i <= r.rating ? 'fill-sun-400 text-sun-400' : 'text-line'" /></div>
                  <p class="mt-2 text-sm text-ink-soft">{{ r.text }}</p>
                </div>
              </li>
              <li v-if="!reviews.length" class="py-8 text-center text-sm text-muted">No written reviews yet.</li>
            </ul>

            <form v-if="!reviewSent" class="card mt-4 p-5" @submit.prevent="reviewSent = true">
              <h3 class="font-semibold">Worked with {{ artisan.name.split(' ')[0] }}? Leave a review</h3>
              <div class="mt-3 flex gap-1">
                <button v-for="i in 5" :key="i" type="button" :aria-label="`${i} stars`" @click="myRating = i">
                  <Star class="size-6 transition" :class="i <= myRating ? 'fill-sun-400 text-sun-400' : 'text-line hover:text-sun-400'" />
                </button>
              </div>
              <textarea v-model="myReview" rows="3" class="input mt-3" placeholder="How was the work, communication and timing?" />
              <AppButton type="submit" class="mt-3" :disabled="!myRating || myReview.length < 10">Submit review</AppButton>
            </form>
            <p v-else class="card mt-4 flex items-center gap-2 p-5 text-sm font-medium text-mint-600"><CheckCircle2 class="size-5" /> Thanks! Your review will appear after moderation.</p>
          </section>
        </div>

        <!-- Booking sidebar -->
        <aside class="lg:pt-6">
          <div class="card sticky top-28 p-6">
            <div class="flex items-baseline justify-between">
              <p class="text-sm text-muted">Starting at</p>
              <span v-if="artisan.available" class="inline-flex items-center gap-1.5 text-xs font-semibold text-mint-600"><span class="size-1.5 rounded-full bg-mint-500" />Available now</span>
              <span v-else class="text-xs font-semibold text-muted">Fully booked this week</span>
            </div>
            <p class="mt-1 text-3xl font-extrabold tabular">{{ naira(artisan.startingAt) }}</p>
            <p class="text-sm text-muted">or {{ naira(artisan.hourly) }} per hour</p>

            <div class="mt-6 grid gap-2">
              <AppButton to="/login" size="lg" block><CalendarCheck class="size-4" /> Book {{ artisan.name.split(' ')[0] }}</AppButton>
              <AppButton to="/login" variant="secondary" size="lg" block><MessageCircle class="size-4" /> Message</AppButton>
            </div>

            <div class="mt-6 rounded-xl bg-mint-50 p-4">
              <p class="flex items-center gap-2 text-sm font-semibold text-mint-600"><Lock class="size-4" /> Escrow protection</p>
              <p class="mt-1 text-xs text-ink-soft">Your payment is held by AllMyNeeds and only released once you confirm the job is complete.</p>
            </div>

            <button class="mx-auto mt-5 flex items-center gap-1.5 text-xs text-muted hover:text-rose-500"><Flag class="size-3.5" /> Report this profile</button>
          </div>
        </aside>
      </div>

      <section class="pt-16">
        <h2 class="text-xl font-bold tracking-tight">You might also need</h2>
        <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ArtisanCard v-for="a in related" :key="a.id" :artisan="a" />
        </div>
      </section>
    </div>
  </div>
</template>
