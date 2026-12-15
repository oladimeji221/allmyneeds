<script setup>
import { computed } from 'vue'
import { Plus, Eye, MessageCircle, ShoppingBag, Pencil, Pause, Play } from 'lucide-vue-next'
import { categoryBySlug } from '@/data/catalog'
import { naira, compact } from '@/lib/format'
import { useGigsStore } from '@/stores/gigs'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'

const store = useGigsStore()
const totals = computed(() => store.gigs.reduce((t, g) => ({ views: t.views + g.stats.views, inquiries: t.inquiries + g.stats.inquiries, orders: t.orders + g.stats.orders }), { views: 0, inquiries: 0, orders: 0 }))
const conv = (g) => (g.stats.views ? ((g.stats.orders / g.stats.views) * 100).toFixed(1) : '0.0')
</script>

<template>
  <div>
    <DashTitle title="My gigs" subtitle="Services clients can book directly from your profile.">
      <AppButton to="/artisan/gigs/new"><Plus class="size-4" /> Create a gig</AppButton>
    </DashTitle>

    <div class="mb-6 grid grid-cols-3 gap-3">
      <div v-for="s in [{ l: 'Total views', v: compact(totals.views), i: Eye }, { l: 'Enquiries', v: totals.inquiries, i: MessageCircle }, { l: 'Orders', v: totals.orders, i: ShoppingBag }]" :key="s.l" class="card p-4">
        <p class="flex items-center gap-1.5 text-xs text-muted"><component :is="s.i" class="size-3.5" />{{ s.l }}</p>
        <p class="mt-1 text-xl font-bold tabular">{{ s.v }}</p>
      </div>
    </div>

    <div class="grid gap-4">
      <article v-for="g in store.gigs" :key="g.id" class="card flex flex-col gap-5 p-5 lg:flex-row lg:items-center" :class="g.status === 'paused' && 'opacity-75'">
        <RouterLink :to="`/artisan/gigs/${g.id}`" class="flex min-w-0 flex-1 items-start gap-4">
          <img v-if="g.images[0]" :src="g.images[0]" alt="" class="size-16 shrink-0 rounded-xl object-cover" />
          <span v-else class="grid size-16 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><CategoryIcon :name="categoryBySlug(g.category).icon" class="size-7" /></span>
          <span class="min-w-0">
            <span class="flex flex-wrap items-center gap-2"><span class="font-semibold hover:text-brand-700">{{ g.title }}</span><StatusBadge :status="g.status" /></span>
            <span class="mt-1 line-clamp-1 block text-sm text-ink-soft">{{ g.description }}</span>
            <span class="mt-1 block text-sm font-semibold tabular">{{ g.pricing === 'hourly' ? `${naira(g.price)}/hr` : `From ${naira(g.price)}` }} <span class="font-normal text-muted">· {{ g.deliveryDays }}-day delivery</span></span>
          </span>
        </RouterLink>
        <dl class="grid grid-cols-4 gap-4 text-center text-xs lg:w-80">
          <div><dt class="text-muted">Views</dt><dd class="mt-0.5 text-base font-bold tabular">{{ compact(g.stats.views) }}</dd></div>
          <div><dt class="text-muted">Enquiries</dt><dd class="mt-0.5 text-base font-bold tabular">{{ g.stats.inquiries }}</dd></div>
          <div><dt class="text-muted">Orders</dt><dd class="mt-0.5 text-base font-bold tabular">{{ g.stats.orders }}</dd></div>
          <div><dt class="text-muted">Conv.</dt><dd class="mt-0.5 text-base font-bold tabular">{{ conv(g) }}%</dd></div>
        </dl>
        <div class="flex gap-2">
          <AppButton :to="`/artisan/gigs/${g.id}/edit`" size="sm" variant="secondary"><Pencil class="size-4" /> Edit</AppButton>
          <AppButton size="sm" variant="ghost" @click="store.toggle(g.id)"><component :is="g.status === 'active' ? Pause : Play" class="size-4" />{{ g.status === 'active' ? 'Pause' : 'Resume' }}</AppButton>
        </div>
      </article>
    </div>
  </div>
</template>
