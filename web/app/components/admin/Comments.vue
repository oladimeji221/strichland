<script setup>
// Article comments: approve before they appear, or delete spam.
const { state, api, notify } = useAdmin()
const all = ref([])
const loading = ref(true)
const show = ref('pending')

const titles = computed(() => Object.fromEntries((state.content?.insights || []).map((a) => [a.slug, a.title])))
const list = computed(() => all.value.filter((c) => c.status === show.value))
const counts = computed(() => ({ pending: all.value.filter((c) => c.status === 'pending').length, approved: all.value.filter((c) => c.status === 'approved').length }))
const sync = (l) => { all.value = l; state.pendingComments = l.filter((c) => c.status === 'pending').length }

async function load() {
  loading.value = true
  try { sync(await api('comments')) } catch (e) { notify(e.message, 'error') } finally { loading.value = false }
}
onMounted(load)

async function set(c, status) {
  try {
    sync(await api('comment', { method: 'POST', body: { id: c.id, status } }))
    notify(status === 'approved' ? 'Approved. The comment is now on the article.' : 'Comment hidden from the article.')
  } catch (e) { notify(e.message, 'error') }
}
async function remove(c) {
  if (!window.confirm(`Delete the comment from ${c.name}? This cannot be undone.`)) return
  try { sync(await api('comment', { method: 'POST', body: { id: c.id, delete: true } })); notify('Comment deleted.') } catch (e) { notify(e.message, 'error') }
}
const when = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const hasLink = (t) => /(https?:\/\/|www\.)/i.test(t)
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Resources</p>
        <h1>Comments</h1>
        <p>Readers' comments on articles. Nothing appears on the website until you approve it. Delete anything that looks like advertising or spam.</p>
      </div>
      <div class="adm-head__actions"><button class="ab" :class="{ 'is-busy': loading }" @click="load">Refresh</button></div>
    </header>
    <div class="adm-card">
      <div class="adm-toolbar">
        <div class="adm-tabs">
          <button :class="{ 'is-on': show === 'pending' }" @click="show = 'pending'">Awaiting approval {{ counts.pending }}</button>
          <button :class="{ 'is-on': show === 'approved' }" @click="show = 'approved'">Approved {{ counts.approved }}</button>
        </div>
      </div>
      <ul v-if="list.length" class="al">
        <li v-for="c in list" :key="c.id" class="cmt">
          <div class="cmt__head">
            <strong>{{ c.name }}</strong>
            <span v-if="c.email" class="cmt__email">{{ c.email }}</span>
            <time>{{ when(c.date) }}</time>
          </div>
          <p class="cmt__on">On <a :href="`${$config.app.baseURL}resources/${c.slug}`" target="_blank">{{ titles[c.slug] || c.slug }}</a></p>
          <p class="cmt__text">{{ c.message }}</p>
          <p v-if="hasLink(c.message)" class="adm-note adm-note--warn" style="margin: 0 0 12px"><Icon name="link" />Contains a link. Comments with links to unrelated sites are usually spam.</p>
          <div class="af-row" style="flex-wrap: wrap">
            <button v-if="c.status === 'pending'" class="ab ab--primary ab--sm" @click="set(c, 'approved')"><Icon name="check" /> Approve</button>
            <button v-else class="ab ab--sm" @click="set(c, 'pending')"><Icon name="eye-off" /> Hide</button>
            <a v-if="c.email" class="ab ab--sm ab--ghost" :href="`mailto:${c.email}`"><Icon name="mail" /> Reply by email</a>
            <button class="ab ab--sm ab--ghost ab--danger" @click="remove(c)"><Icon name="trash" /> Delete</button>
          </div>
        </li>
      </ul>
      <div v-else-if="!loading" class="adm-empty"><Icon name="check" /><strong>{{ show === 'pending' ? 'Nothing waiting' : 'No approved comments yet' }}</strong>{{ show === 'pending' ? 'New comments will appear here for approval.' : 'Approved comments show under their article.' }}</div>
    </div>
  </section>
</template>

<style scoped>
.cmt { padding: 18px 16px; border-radius: 12px; border: 1px solid var(--line); background: #fff; }
.cmt + .cmt { margin-top: 10px; }
.cmt__head { display: flex; flex-wrap: wrap; gap: 4px 14px; align-items: baseline; }
.cmt__email, .cmt__head time { font-size: 13px; color: var(--muted); }
.cmt__on { margin: 4px 0 10px; font-size: 13.5px; color: var(--muted); }
.cmt__on a { color: var(--green); }
.cmt__text { margin: 0 0 14px; white-space: pre-line; }
</style>
