// Loads the editable content. Build/prerender: from CONTENT_URL (live site) or seed/content.json.
// Browser: refreshes once from api/content.php?lite=1 so dashboard edits appear without a rebuild.
const lite = (data) => ({
  ...data,
  insights: (data.insights || [])
    .filter((a) => a.published !== false)
    .map(({ body, ...rest }) => rest)
    .sort((a, b) => (a.date < b.date ? 1 : -1)),
  team: (data.team || []).filter((m) => !m.hidden),
  jobs: (data.jobs || []).filter((j) => j.open),
})

export default defineNuxtPlugin(async (nuxtApp) => {
  const site = useSite()

  if (import.meta.server) {
    const data = await serverContent()
    site.value = { ...lite(data), live: false }
    return
  }

  const load = async () => {
    try {
      const res = await fetch(apiUrl('content.php?lite=1'), { headers: { Accept: 'application/json' } })
      if (!res.ok || !(res.headers.get('content-type') || '').includes('json')) return
      site.value = { ...lite(await res.json()), live: true }
    } catch {
      /* keep the pre-rendered content */
    }
  }
  // SPA shell (e.g. an article published after the last build): nothing was pre-rendered,
  // so load the content before the first render. Otherwise refresh quietly after mount.
  if (!nuxtApp.payload.serverRendered) await load()
  else nuxtApp.hook('app:mounted', load)
})
