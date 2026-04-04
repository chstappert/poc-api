<template>
  <UApp>
    <UContainer class="min-h-screen py-6">
      <header class="flex items-center justify-between mb-8">
        <NuxtLink to="/" class="text-xl font-bold">
          📑 Bookmarks
        </NuxtLink>
        <UButton
          v-if="isAuthenticated"
          variant="ghost"
          color="neutral"
          icon="i-lucide-log-out"
          @click="logout"
        >
          Logout
        </UButton>
      </header>
      <slot />
    </UContainer>
  </UApp>
</template>

<script setup lang="ts">
const { isAuthenticated, logout } = useAuth()
</script>
