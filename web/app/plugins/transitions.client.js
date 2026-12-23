// Branded cover between pages: slide panels in, swap the page, slide them away.
import { transition } from '~/composables/transition'

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  router.beforeEach(async (to, from) => {
    if (!from.name || to.path === from.path || to.path.startsWith('/admin') || from.path.startsWith('/admin')) return
    await transition.cover()
  })
  nuxtApp.hook('page:finish', () => {
    if (transition.active.value) setTimeout(() => transition.reveal(), 60)
  })
})
