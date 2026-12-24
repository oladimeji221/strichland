<script setup>
// Website dashboard: one sign-in for the firm to manage resources, team, roles and contact details.
definePageMeta({ layout: 'admin' })
useHead({ title: 'Dashboard | Strichland Law Practice', meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

const { state, api, boot, notify } = useAdmin()
const route = useRoute()
const router = useRouter()

const sections = [
  { k: 'overview', label: 'Overview', icon: 'grid' },
  { k: 'articles', label: 'Resources', icon: 'doc' },
  { k: 'comments', label: 'Comments', icon: 'chat' },
  { k: 'team', label: 'Team', icon: 'users' },
  { k: 'jobs', label: 'Careers', icon: 'briefcase' },
  { k: 'contact', label: 'Contact details', icon: 'phone' },
  { k: 'inbox', label: 'Inbox', icon: 'inbox' },
  { k: 'subscribers', label: 'Subscribers', icon: 'mail' },
  { k: 'account', label: 'Account', icon: 'key' },
]
const views = {
  overview: resolveComponent('AdminOverview'),
  articles: resolveComponent('AdminArticles'),
  comments: resolveComponent('AdminComments'),
  team: resolveComponent('AdminTeam'),
  jobs: resolveComponent('AdminJobs'),
  contact: resolveComponent('AdminContact'),
  inbox: resolveComponent('AdminInbox'),
  subscribers: resolveComponent('AdminSubscribers'),
  account: resolveComponent('AdminAccount'),
}
const current = computed(() => (views[route.query.s] ? route.query.s : 'overview'))
const start = ref('')
const view = ref(null)

function go(k, intent = '') {
  if (k === current.value && !intent) return
  if (view.value?.dirty && !window.confirm('You have unsaved changes. Leave this page without saving?')) return
  start.value = intent
  router.push({ query: k === 'overview' ? {} : { s: k } })
  window.scrollTo({ top: 0 })
}

async function logout() {
  if (view.value?.dirty && !window.confirm('You have unsaved changes. Sign out anyway?')) return
  try { await api('logout', { method: 'POST' }) } catch {}
  state.auth = false
  state.content = null
  notify('Signed out.')
}

onMounted(boot)
</script>

<template>
  <div v-if="!state.ready" class="adm-wait" aria-busy="true"><LogoMark /></div>
  <AdminLogin v-else-if="!state.auth || state.mustChange || !state.content" />
  <div v-else class="adm">
    <aside class="adm-side">
      <div class="adm-side__brand"><Logo light /></div>
      <p class="adm-side__tag">Website dashboard</p>
      <nav class="adm-nav" aria-label="Dashboard">
        <button v-for="s in sections" :key="s.k" class="adm-nav__btn" :class="{ 'is-on': current === s.k }" :aria-current="current === s.k ? 'page' : undefined" @click="go(s.k)">
          <Icon :name="s.icon" /><span>{{ s.label }}</span>
          <b v-if="s.k === 'inbox' && state.unread" class="adm-nav__count">{{ state.unread }}</b>
          <b v-if="s.k === 'comments' && state.pendingComments" class="adm-nav__count">{{ state.pendingComments }}</b>
        </button>
      </nav>
      <div class="adm-side__foot">
        <a class="adm-nav__btn" :href="$config.app.baseURL" target="_blank"><Icon name="arrow-up-right" /><span>View website</span></a>
        <button class="adm-nav__btn" @click="logout"><Icon name="logout" /><span>Sign out</span></button>
      </div>
    </aside>
    <main class="adm-main">
      <component :is="views[current]" :key="current" ref="view" :start="start" @go="go" />
    </main>
  </div>
</template>

<style scoped>
.adm-wait { min-height: 100vh; display: grid; place-items: center; background: var(--night); }
.adm-wait :deep(svg) { width: 54px; height: auto; animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.4; } }
</style>
