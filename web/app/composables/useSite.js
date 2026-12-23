// Content that staff edit in the dashboard (contact, stats, team, open roles, article list).
// Pages are pre-rendered with the content available at build time; in the browser the
// latest version is fetched from api/content.php, so dashboard edits show immediately.
export const useSite = () =>
  useState('site', () => ({
    contact: { phone: '', phoneLink: '', phone2: '', phone2Link: '', whatsapp: '', email: '', offices: [], hours: '', socials: {} },
    stats: [],
    team: [],
    jobs: [],
    insights: [],
    live: false,
  }))

/** Stored image path (media/…, uploads/…) or URL → src usable from any page. */
export const asset = (p) => {
  if (!p) return ''
  if (/^https?:\/\//.test(p)) return p
  return useRuntimeConfig().app.baseURL + p.replace(/^\//, '')
}

export const apiUrl = (file) => `${useRuntimeConfig().app.baseURL}api/${file}`

export function useContact() {
  const site = useSite()
  const c = computed(() => site.value.contact || {})
  const whatsapp = (text = 'Hello Strichland Law Practice, I would like to book a consultation.') =>
    c.value.whatsapp ? `https://wa.me/${c.value.whatsapp}?text=${encodeURIComponent(text)}` : ''
  const mapsLink = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
  return { contact: c, whatsapp, mapsLink }
}

export const formatDate = (d) => {
  if (!d) return ''
  const dt = new Date(`${d}T12:00:00`)
  return isNaN(dt) ? d : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export const readingTime = (html) => {
  const words = String(html || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}
