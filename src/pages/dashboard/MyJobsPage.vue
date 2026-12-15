<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { Plus, Eye, Users, MapPin, CheckCircle2 } from 'lucide-vue-next'
import { MY_JOBS } from '@/data/account'
import { categoryBySlug } from '@/data/catalog'
import { naira, timeAgo } from '@/lib/format'
import DashTitle from '@/components/dashboard/DashTitle.vue'
import StatusBadge from '@/components/dashboard/StatusBadge.vue'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'

const route = useRoute()
const justPosted = !!route.query.posted
const tab = ref('all')
const list = computed(() => MY_JOBS.filter((j) => tab.value === 'all' || j.status === tab.value))
</script>

<template>
  <div>
    <DashTitle title="My jobs" subtitle="Jobs you’ve posted and the artisans who applied.">
      <AppButton to="/dashboard/jobs/new"><Plus class="size-4" /> Post a job</AppButton>
    </DashTitle>

    <p v-if="justPosted" class="mb-5 flex items-center gap-2 rounded-xl bg-mint-50 px-4 py-3 text-sm font-medium text-mint-600"><CheckCircle2 class="size-4" /> Your job is live! We’re notifying matching artisans near you.</p>

    <div class="mb-5 flex w-fit gap-1 rounded-xl bg-white p-1 shadow-card">
      <button v-for="t in [['all', 'All'], ['open', 'Open'], ['in_progress', 'In progress'], ['closed', 'Closed']]" :key="t[0]" class="rounded-lg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap" :class="tab === t[0] ? 'bg-brand-600 text-white' : 'text-ink-soft'" @click="tab = t[0]">{{ t[1] }}</button>
    </div>

    <div class="grid gap-3">
      <RouterLink v-for="j in list" :key="j.id" :to="`/dashboard/jobs/${j.id}`" class="card flex flex-col gap-4 p-5 transition hover:border-brand-200 hover:shadow-lift sm:flex-row sm:items-center">
        <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><CategoryIcon :name="categoryBySlug(j.category).icon" class="size-5" /></span>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2"><p class="font-semibold">{{ j.title }}</p><StatusBadge :status="j.status" /></div>
          <p class="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
            <span>Posted {{ timeAgo(j.posted).toLowerCase() }}</span>
            <span class="inline-flex items-center gap-1"><MapPin class="size-3.5" />{{ j.city }}, {{ j.state }}</span>
            <span class="inline-flex items-center gap-1"><Eye class="size-3.5" />{{ j.views }} views</span>
          </p>
        </div>
        <div class="flex items-center gap-6">
          <p class="text-sm font-semibold tabular">{{ naira(j.budgetMin) }} – {{ naira(j.budgetMax) }}</p>
          <span class="inline-flex items-center gap-1.5 rounded-xl bg-canvas px-3 py-2 text-sm font-semibold"><Users class="size-4 text-brand-600" />{{ j.applicants.length }}</span>
        </div>
      </RouterLink>
      <div v-if="!list.length" class="card py-14 text-center text-sm text-muted">No jobs in this tab.</div>
    </div>
  </div>
</template>
