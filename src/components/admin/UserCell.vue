<script setup>
import UserAvatar from '@/components/ui/UserAvatar.vue'

// Avatar + name + secondary line. Links to the admin user page unless `link` is false.
defineProps({ user: Object, sub: String, link: { type: Boolean, default: true } })
</script>

<template>
  <div v-if="user" class="flex min-w-0 items-center gap-3">
    <UserAvatar :name="user.name" size="sm" :verified="user.kyc === 'verified'" />
    <div class="min-w-0">
      <RouterLink v-if="link" :to="`/admin/users/${user.id}`" class="block truncate font-medium hover:text-brand-700" @click.stop>{{ user.name }}</RouterLink>
      <p v-else class="truncate font-medium">{{ user.name }}</p>
      <p class="truncate text-xs text-muted">{{ sub ?? user.email }}</p>
    </div>
  </div>
</template>
