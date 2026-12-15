<script setup>
import { computed } from 'vue'
import { MapPin, Clock, Users, Wifi } from 'lucide-vue-next'
import { categoryBySlug } from '@/data/catalog'
import { naira, timeAgo } from '@/lib/format'
import CategoryIcon from '@/components/ui/CategoryIcon.vue'
import SaveButton from '@/components/ui/SaveButton.vue'

const props = defineProps({ job: { type: Object, required: true }, compact: Boolean })
const category = computed(() => categoryBySlug(props.job.category))
const period = { month: '/mo', project: ' per project' }
</script>

<template>
  <RouterLink :to="{ name: 'job', params: { id: job.id } }" class="card group flex gap-4 p-4 transition hover:border-brand-200 hover:shadow-lift sm:p-5">
    <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
      <CategoryIcon :name="category.icon" class="size-5.5" />
    </span>
    <div class="min-w-0 flex-1">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="mb-1 flex flex-wrap items-center gap-1.5">
            <span v-if="job.featured" class="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700">Featured</span>
            <span v-if="job.urgent" class="rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-600">Urgent</span>
            <span class="text-xs text-muted">{{ job.company }}</span>
          </div>
          <h3 class="truncate font-semibold group-hover:text-brand-700">{{ job.title }}</h3>
        </div>
        <SaveButton v-if="!compact" type="job" :id="job.id" class="shrink-0 !bg-canvas" />
      </div>
      <p v-if="!compact" class="mt-1 line-clamp-1 text-sm text-ink-soft">{{ job.summary }}</p>
      <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
        <span class="inline-flex items-center gap-1"><component :is="job.remote ? Wifi : MapPin" class="size-3.5" />{{ job.remote ? 'Remote' : `${job.city}, ${job.state.replace('FCT - ', '')}` }}</span>
        <span class="rounded-md bg-canvas px-1.5 py-0.5 font-medium text-ink-soft">{{ job.type }}</span>
        <span class="inline-flex items-center gap-1"><Clock class="size-3.5" />{{ timeAgo(job.posted) }}</span>
        <span v-if="!compact" class="inline-flex items-center gap-1"><Users class="size-3.5" />{{ job.applicants }} applicants</span>
      </div>
    </div>
    <div class="hidden shrink-0 text-right sm:block">
      <p class="text-sm font-bold text-ink tabular">{{ naira(job.salaryMin) }} – {{ naira(job.salaryMax) }}</p>
      <p class="text-xs text-muted">{{ period[job.period] }}<template v-if="job.negotiable"> · negotiable</template></p>
    </div>
  </RouterLink>
</template>
