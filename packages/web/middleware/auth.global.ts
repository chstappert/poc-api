export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()

  // Let login page be accessible without auth
  if (to.path === '/login') {
    if (isAuthenticated.value) return navigateTo('/')
    return
  }

  // All other pages require auth
  if (!isAuthenticated.value) {
    return navigateTo('/login')
  }
})
