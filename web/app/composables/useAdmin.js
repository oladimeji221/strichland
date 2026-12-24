// Dashboard state and API client. Talks to api/admin.php with the session cookie and,
// for every change, the CSRF token the server issued for this session.
const state = reactive({
  ready: false,
  auth: false,
  mustChange: false,
  csrf: '',
  content: null,
  unread: 0,
  pendingComments: 0,
  toast: null,
})
let toastTimer = 0

export function useAdmin() {
  async function api(action, { method = 'GET', body, form, query = {} } = {}) {
    const q = new URLSearchParams({ action, ...query })
    const opts = { method, credentials: 'same-origin', headers: {} }
    if (method !== 'GET') opts.headers['X-CSRF'] = state.csrf
    if (form) opts.body = form
    else if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json'
      opts.body = JSON.stringify(body)
    }
    let res
    try {
      res = await fetch(apiUrl(`admin.php?${q}`), opts)
    } catch {
      throw new Error('Could not reach the server. Check your connection and try again.')
    }
    let data = null
    try { data = await res.json() } catch {}
    if (res.status === 401 && action !== 'login') {
      state.auth = false
      state.content = null
    }
    if (!res.ok) throw new Error(data?.error || `The server returned an error (${res.status}).`)
    return data
  }

  function setSession(s) {
    state.auth = !!s.auth
    state.mustChange = !!s.mustChange
    if (s.csrf) state.csrf = s.csrf
  }

  async function boot() {
    try { setSession(await api('session')) } catch (e) { notify(e.message, 'error') }
    if (state.auth && !state.mustChange) await loadContent()
    state.ready = true
  }

  async function loadContent() {
    state.content = await api('content')
    refreshUnread()
  }

  async function refreshUnread() {
    try {
      const [msgs, comments] = await Promise.all([api('messages'), api('comments')])
      state.unread = msgs.filter((m) => !m.read).length
      state.pendingComments = comments.filter((c) => c.status === 'pending').length
    } catch {}
  }

  /** Save one section (contact, stats, team, insights, jobs); returns the cleaned data. */
  async function save(section, data) {
    const res = await api('save', { method: 'POST', body: { section, data } })
    state.content = res.content
    return res.content[section]
  }

  async function upload(file, kind = 'insights') {
    const form = new FormData()
    form.append('file', file)
    const res = await api('upload', { method: 'POST', form, query: { kind } })
    return res.path
  }

  function notify(text, type = 'ok') {
    clearTimeout(toastTimer)
    state.toast = { text, type, id: Date.now() }
    toastTimer = setTimeout(() => (state.toast = null), type === 'error' ? 6000 : 3200)
  }

  return { state, api, boot, setSession, loadContent, refreshUnread, save, upload, notify }
}

/** Deep copy for editing without touching saved state until "Save". */
export const clone = (v) => JSON.parse(JSON.stringify(v ?? null))

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
