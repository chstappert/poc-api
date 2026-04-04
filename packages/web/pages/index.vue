<template>
  <div>
    <div class="flex flex-col sm:flex-row gap-4 mb-6">
      <!-- Search -->
      <UInput
        v-model="search"
        placeholder="Search bookmarks…"
        icon="i-lucide-search"
        class="flex-1"
        @update:model-value="debouncedRefresh"
      />

      <!-- Tag filter -->
      <USelect
        v-model="selectedTag"
        :items="tagOptions"
        placeholder="All tags"
        class="w-48"
        @update:model-value="onTagChange"
      />

      <UButton icon="i-lucide-plus" @click="showCreate = true">
        New Bookmark
      </UButton>
    </div>

    <!-- Bookmarks list -->
    <div v-if="pending" class="flex justify-center py-12">
      <UIcon name="i-lucide-loader" class="animate-spin text-2xl" />
    </div>

    <div v-else-if="bookmarks?.data?.length" class="space-y-3">
      <UCard
        v-for="bm in bookmarks.data"
        :key="bm.id"
        class="hover:ring-1 hover:ring-primary transition-all"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <img
                v-if="bm.faviconUrl"
                :src="bm.faviconUrl"
                class="w-4 h-4 rounded"
                alt=""
              >
              <a
                :href="bm.url"
                target="_blank"
                class="font-medium text-primary hover:underline truncate"
              >
                {{ bm.title }}
              </a>
            </div>
            <p v-if="bm.description" class="text-sm text-dimmed mt-1 line-clamp-2">
              {{ bm.description }}
            </p>
            <div class="flex items-center gap-1.5 mt-2 flex-wrap">
              <UBadge
                v-for="tag in bm.tags"
                :key="tag"
                variant="subtle"
                size="sm"
                class="cursor-pointer"
                @click="selectedTag = tag; refresh()"
              >
                {{ tag }}
              </UBadge>
              <span class="text-xs text-dimmed ml-2">
                {{ new Date(bm.createdAt).toLocaleDateString() }}
              </span>
            </div>
          </div>

          <div class="flex gap-1 shrink-0">
            <UButton
              variant="ghost"
              color="neutral"
              icon="i-lucide-pencil"
              size="sm"
              @click="editBookmark(bm)"
            />
            <UButton
              variant="ghost"
              color="error"
              icon="i-lucide-trash-2"
              size="sm"
              @click="deleteBookmark(bm.id)"
            />
          </div>
        </div>
      </UCard>

      <!-- Pagination -->
      <div v-if="bookmarks.meta.totalPages > 1" class="flex justify-center pt-4">
        <UPagination
          v-model="page"
          :total="bookmarks.meta.total"
          :items-per-page="20"
          @update:model-value="refresh"
        />
      </div>
    </div>

    <div v-else class="text-center py-12 text-dimmed">
      <UIcon name="i-lucide-bookmark" class="text-4xl mb-2" />
      <p>No bookmarks yet. Create your first one!</p>
    </div>

    <!-- Create/Edit Modal -->
    <UModal v-model:open="showModal">
      <template #content>
        <UCard>
          <template #header>
            <h2 class="text-lg font-semibold">
              {{ editing ? 'Edit Bookmark' : 'New Bookmark' }}
            </h2>
          </template>

          <div class="space-y-4">
            <UFormField label="URL" required>
              <UInput v-model="form.url" placeholder="https://…" />
            </UFormField>

            <UFormField label="Title" required>
              <UInput v-model="form.title" placeholder="Page title" />
            </UFormField>

            <UFormField label="Description">
              <UTextarea v-model="form.description" placeholder="Optional description" />
            </UFormField>

            <UFormField label="Tags">
              <UInput
                v-model="form.tagsInput"
                placeholder="Comma-separated: vue, api, learning"
              />
            </UFormField>
          </div>

          <template #footer>
            <div class="flex justify-end gap-2">
              <UButton variant="ghost" color="neutral" @click="showModal = false">
                Cancel
              </UButton>
              <UButton :loading="saving" @click="saveBookmark">
                {{ editing ? 'Update' : 'Create' }}
              </UButton>
            </div>
          </template>
        </UCard>
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

interface Bookmark {
  id: string
  url: string
  title: string
  description: string | null
  faviconUrl: string | null
  tags: string[]
  createdAt: string
  updatedAt: string
}

interface BookmarksResponse {
  data: Bookmark[]
  meta: { total: number; page: number; perPage: number; totalPages: number }
}

const { apiFetch } = useAuth()

const search = ref('')
const selectedTag = ref('_all')
const page = ref(1)

// Use client-only fetching to avoid SSR issues with cookie-based auth
const { data: tagsData } = useAsyncData('tags', () =>
  apiFetch<{ data: { id: string; name: string; bookmarkCount: number }[] }>('/api/v1/tags'),
  { server: false },
)

const tagOptions = computed(() => {
  const items = [{ label: 'All tags', value: '_all' }]
  if (tagsData.value?.data) {
    for (const t of tagsData.value.data) {
      items.push({ label: `${t.name} (${t.bookmarkCount})`, value: t.name })
    }
  }
  return items
})

function onTagChange() {
  page.value = 1
  refresh()
}

const { data: bookmarks, pending, refresh } = useAsyncData<BookmarksResponse>(
  'bookmarks',
  () => {
    const params: Record<string, string | number> = { page: page.value, perPage: 20 }
    if (search.value) params.search = search.value
    if (selectedTag.value && selectedTag.value !== '_all') params.tag = selectedTag.value
    return apiFetch('/api/v1/bookmarks', { params })
  },
  { server: false, watch: [page] },
)

// Debounced search
let debounceTimer: ReturnType<typeof setTimeout>
function debouncedRefresh() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    page.value = 1
    refresh()
  }, 300)
}

// Form state
const showCreate = ref(false)
const showModal = computed({
  get: () => showCreate.value || !!editing.value,
  set: (v) => { if (!v) { showCreate.value = false; editing.value = null } },
})
const editing = ref<Bookmark | null>(null)
const saving = ref(false)

const form = reactive({
  url: '',
  title: '',
  description: '',
  tagsInput: '',
})

function editBookmark(bm: Bookmark) {
  editing.value = bm
  form.url = bm.url
  form.title = bm.title
  form.description = bm.description ?? ''
  form.tagsInput = bm.tags.join(', ')
}

watch(showCreate, (v) => {
  if (v) {
    editing.value = null
    form.url = ''
    form.title = ''
    form.description = ''
    form.tagsInput = ''
  }
})

async function saveBookmark() {
  saving.value = true
  const tags = form.tagsInput
    .split(',')
    .map(t => t.trim())
    .filter(Boolean)

  const body = {
    url: form.url,
    title: form.title,
    description: form.description || undefined,
    tags,
  }

  try {
    if (editing.value) {
      await apiFetch(`/api/v1/bookmarks/${editing.value.id}`, { method: 'PUT', body })
    }
    else {
      await apiFetch('/api/v1/bookmarks', { method: 'POST', body })
    }
    showModal.value = false
    await refresh()
    await refreshNuxtData('tags')
  }
  catch (e: any) {
    console.error('Save failed:', e)
  }
  finally {
    saving.value = false
  }
}

async function deleteBookmark(id: string) {
  if (!confirm('Delete this bookmark?')) return
  try {
    await apiFetch(`/api/v1/bookmarks/${id}`, { method: 'DELETE' })
    await refresh()
    await refreshNuxtData('tags')
  }
  catch (e: any) {
    console.error('Delete failed:', e)
  }
}
</script>
