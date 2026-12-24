<script setup>
// Enquiries and job applications sent from the website forms.
const { state, api, notify } = useAdmin()
const all = ref([])
const loading = ref(true)
const kind = ref('all')
const openId = ref('')

const list = computed(() => all.value.filter((m) => kind.value === 'all' || m.type === kind.value))
const counts = computed(() => ({
  all: all.value.length,
  enquiry: all.value.filter((m) => m.type === 'enquiry').length,
  application: all.value.filter((m) => m.type === 'application').length,
}))
const current = computed(() => all.value.find((m) => m.id === openId.value))
const sync = (msgs) => { all.value = msgs; state.unread = msgs.filter((m) => !m.read).length }

async function load() {
  loading.value = true
  try { sync(await api('messages')) } catch (e) { notify(e.message, 'error') } finally { loading.value = false }
}
onMounted(load)

async function mark(m, read) {
  try { sync((await api('message', { method: 'POST', body: { id: m.id, read } })).messages) } catch (e) { notify(e.message, 'error') }
}
async function open(m) {
  openId.value = openId.value === m.id ? '' : m.id
  if (openId.value && !m.read) await mark(m, true)
}
async function remove(m) {
  if (!window.confirm(`Delete the message from ${m.name}?${m.file ? ' The attached CV is deleted too.' : ''}`)) return
  try {
    sync((await api('message', { method: 'POST', body: { id: m.id, delete: true } })).messages)
    openId.value = ''
    notify('Message deleted.')
  } catch (e) { notify(e.message, 'error') }
}
const when = (iso) => {
  const d = new Date(iso)
  return isNaN(d) ? iso : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
const fileUrl = (m) => apiUrl(`admin.php?action=file&id=${encodeURIComponent(m.id)}`)
const reply = (m) => `mailto:${m.email}?subject=${encodeURIComponent(m.type === 'application' ? `Your application to Strichland Law Practice` : `Re: your enquiry to Strichland Law Practice`)}`
const waLink = (m) => {
  let d = String(m.phone || '').replace(/\D/g, '')
  if (d.startsWith('0')) d = '234' + d.slice(1)
  return d.length >= 10 ? `https://wa.me/${d}` : ''
}
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Inbox</p>
        <h1>Messages</h1>
        <p>Enquiries from the Contact page and applications from the Careers page. A copy of each is also emailed to the firm.</p>
      </div>
      <div class="adm-head__actions"><button class="ab" :class="{ 'is-busy': loading }" @click="load">Refresh</button></div>
    </header>
    <div class="adm-card">
      <div class="adm-toolbar">
        <div class="adm-tabs">
          <button :class="{ 'is-on': kind === 'all' }" @click="kind = 'all'">All {{ counts.all }}</button>
          <button :class="{ 'is-on': kind === 'enquiry' }" @click="kind = 'enquiry'">Enquiries {{ counts.enquiry }}</button>
          <button :class="{ 'is-on': kind === 'application' }" @click="kind = 'application'">Applications {{ counts.application }}</button>
        </div>
      </div>
      <ul v-if="list.length" class="al">
        <li v-for="m in list" :key="m.id" class="msg" :class="{ 'is-open': openId === m.id, 'is-new': !m.read }">
          <button class="al__row msg__row" :aria-expanded="openId === m.id" @click="open(m)">
            <span class="msg__dot" aria-hidden="true" />
            <span class="al__main">
              <span class="al__title">{{ m.name }} <span v-if="!m.read" class="pill pill--new">New</span></span>
              <span class="al__meta"><span class="pill">{{ m.type === 'application' ? 'Application' : 'Enquiry' }}</span>{{ m.topic || 'No topic' }}<span v-if="m.file">· CV attached</span></span>
            </span>
            <time class="msg__time">{{ when(m.date) }}</time>
          </button>
          <div v-if="openId === m.id && current" class="msg__body">
            <dl class="msg__info">
              <div><dt>Email</dt><dd><a :href="`mailto:${m.email}`">{{ m.email }}</a></dd></div>
              <div v-if="m.phone"><dt>Phone</dt><dd><a :href="`tel:${m.phone}`">{{ m.phone }}</a></dd></div>
              <div v-if="m.topic"><dt>{{ m.type === 'application' ? 'Role' : 'Matter' }}</dt><dd>{{ m.topic }}</dd></div>
            </dl>
            <p class="msg__text">{{ m.message || '(no message)' }}</p>
            <div class="af-row" style="flex-wrap: wrap">
              <a class="ab ab--primary ab--sm" :href="reply(m)"><Icon name="mail" /> Reply by email</a>
              <a v-if="waLink(m)" class="ab ab--sm" :href="waLink(m)" target="_blank" rel="noopener"><Icon name="whatsapp" /> WhatsApp</a>
              <a v-if="m.file" class="ab ab--sm" :href="fileUrl(m)"><Icon name="download" /> {{ m.file.name || 'Download CV' }}</a>
              <button class="ab ab--sm ab--ghost" @click="mark(m, false)">Mark unread</button>
              <button class="ab ab--sm ab--ghost ab--danger" @click="remove(m)"><Icon name="trash" /> Delete</button>
            </div>
          </div>
        </li>
      </ul>
      <div v-else-if="!loading" class="adm-empty"><Icon name="inbox" /><strong>No messages yet</strong>New enquiries and applications will appear here.</div>
    </div>
  </section>
</template>

<style scoped>
.msg { border-radius: 12px; }
.msg.is-open { background: #f7f6f1; box-shadow: inset 0 0 0 1px var(--line); }
.msg__row { width: 100%; text-align: left; }
.msg.is-open .msg__row:hover { background: transparent; border-color: transparent; }
.msg__dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; background: transparent; }
.msg.is-new .msg__dot { background: var(--green); }
.msg:not(.is-new) .al__title { font-weight: 500; }
.msg__time { font-size: 13px; color: var(--muted); white-space: nowrap; }
.msg__body { padding: 4px 22px 22px 36px; display: flex; flex-direction: column; gap: 16px; }
.msg__info { display: flex; flex-wrap: wrap; gap: 8px 28px; margin: 0; }
.msg__info dt { font-family: var(--f-mono); font-size: 10.5px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }
.msg__info dd { margin: 2px 0 0; }
.msg__info a { color: var(--green); }
.msg__text { margin: 0; white-space: pre-wrap; background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px; line-height: 1.6; }
@media (max-width: 700px) {
  .msg__time { width: 100%; padding-left: 22px; }
  .msg__body { padding: 4px 14px 18px; }
}
</style>
