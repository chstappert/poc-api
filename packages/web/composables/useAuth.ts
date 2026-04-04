const API_KEY_COOKIE = 'poc-api-key'

export function useAuth() {
  const apiKey = useCookie(API_KEY_COOKIE, {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })

  const isAuthenticated = computed(() => !!apiKey.value)

  const config = useRuntimeConfig()

  /** Pre-configured $fetch with Bearer token and API base URL */
  const apiFetch = $fetch.create({
    baseURL: config.public.apiBase as string,
    onRequest({ options }) {
      if (apiKey.value) {
        const headers = new Headers(options.headers as HeadersInit)
        headers.set('Authorization', `Bearer ${apiKey.value}`)
        options.headers = headers
      }
    },
    onResponseError({ response }) {
      if (response.status === 401) {
        apiKey.value = null
        navigateTo('/login')
      }
    },
  })

  function login(key: string) {
    apiKey.value = key
  }

  function logout() {
    apiKey.value = null
    navigateTo('/login')
  }

  return {
    apiKey: readonly(apiKey),
    isAuthenticated,
    apiFetch,
    login,
    logout,
  }
}
