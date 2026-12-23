// Build-time content source (only runs on the server while pre-rendering).
// While pre-rendering it is read once; in development every request reads it fresh, so
// dashboard edits show up on reload.
let cache
export async function serverContent() {
  if (cache && !import.meta.dev) return cache
  const url = useRuntimeConfig().contentUrl
  if (url) {
    try {
      cache = await $fetch(url, { responseType: 'json', timeout: 15000 })
      if (cache && Array.isArray(cache.team)) return cache
      throw new Error('unexpected response')
    } catch (e) {
      throw new Error(`Could not load content from CONTENT_URL (${url}): ${e.message}`)
    }
  }
  cache = (await import('../../seed/content.json')).default
  return cache
}

/** One article with its body (pages/resources/[slug] on the server). */
export async function serverArticle(slug) {
  const data = await serverContent()
  const a = (data.insights || []).find((x) => x.slug === slug && x.published !== false)
  if (a && a.body !== undefined) return a
  const url = useRuntimeConfig().contentUrl
  if (url && a) return await $fetch(`${url.split('?')[0]}?article=${encodeURIComponent(slug)}`)
  return a || null
}
