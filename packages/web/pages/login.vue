<template>
  <div class="max-w-sm mx-auto mt-20">
    <UCard>
      <template #header>
        <h1 class="text-lg font-semibold">Connect to API</h1>
        <p class="text-sm text-gray-500 mt-1">
          Paste your API key (starts with <code>bm_</code>) to get started.
        </p>
      </template>

      <UFormField label="API Key">
        <UInput
          v-model="key"
          placeholder="bm_..."
          type="password"
          icon="i-lucide-key-round"
          autofocus
          class="font-mono"
        />
      </UFormField>

      <p v-if="error" class="text-red-500 text-sm mt-2">{{ error }}</p>

      <template #footer>
        <UButton block :loading="loading" @click="connect">
          Connect
        </UButton>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { login, apiFetch } = useAuth()

const key = ref('')
const error = ref('')
const loading = ref(false)

async function connect() {
  const trimmed = key.value.trim()
  if (!trimmed.startsWith('bm_')) {
    error.value = 'API key must start with bm_'
    return
  }

  loading.value = true
  error.value = ''

  try {
    // Validate the key by hitting the account endpoint
    await $fetch('/api/v1/account', {
      baseURL: useRuntimeConfig().public.apiBase as string,
      headers: { Authorization: `Bearer ${trimmed}` },
    })
    login(trimmed)
    navigateTo('/')
  }
  catch {
    error.value = 'Invalid or revoked API key'
  }
  finally {
    loading.value = false
  }
}
</script>
