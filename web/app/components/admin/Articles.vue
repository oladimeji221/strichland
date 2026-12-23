<script setup>
// Resources: list, search, write and publish articles.
import { clone, slugify, today } from '~/composables/useAdmin'

const props = defineProps({ start: { type: String, default: '' } })
const { state, save, notify } = useAdmin()
const list = computed(() => [...(state.content?.insights || [])].sort((a, b) => (a.date < b.date ? 1 : -1)))
const q = ref('')
const show = ref('all')
const shown = computed(() => {
  const s = q.value.trim().toLowerCase()
  return list.value.filter((a) =>
    (show.value === 'all' || (show.value === 'live') === !!a.published) &&
    (!s || `${a.title} ${a.category} ${a.author}`.toLowerCase().includes(s)))
})
const counts = computed(() => ({ all: list.value.length, live: list.value.filter((a) => a.published).length, draft: list.value.filter((a) => !a.published).length }))
const categories = computed(() => [...new Set(['Insight', 'Article', 'News', 'Legal Update', ...list.value.map((a) => a.category)])].filter(Boolean))

// ── editor ──
const draft = ref(null)
const original = ref('')
const busy = ref(false)
const slugTouched = ref(false)
const dirty = computed(() => draft.value && JSON.stringify(draft.value) !== original.value)
const isNew = computed(() => draft.value && !list.value.some((a) => a.id === draft.value.id))
const siteUrl = 'https://strichlandlp.com/resources/'

function open(a) {
  draft.value = a ? clone(a) : {
    id: Math.random().toString(16).slice(2, 14), slug: '', title: '', date: today(), category: 'Insight',
    image: '', excerpt: '', body: '', author: 'Strichland Law Practice', published: false,
  }
  slugTouched.value = !!a
  original.value = JSON.stringify(draft.value)
  window.scrollTo({ top: 0 })
}
function close() {
  if (dirty.value && !window.confirm('You have unsaved changes. Leave without saving?')) return
  draft.value = null
}
watch(() => draft.value?.title, (t) => { if (draft.value && !slugTouched.value) draft.value.slug = slugify(t) })

async function commit(publish) {
  const d = draft.value
  if (!d.title.trim()) return notify('Give the article a title first.', 'error')
  if (publish !== undefined) d.published = publish
  if (d.published && !d.body.trim()) return notify('The article has no text yet.', 'error')
  busy.value = true
  try {
    const all = clone(state.content.insights || [])
    const i = all.findIndex((a) => a.id === d.id)
    if (i >= 0) all[i] = d
    else all.unshift(d)
    const saved = await save('insights', all)
    const fresh = saved.find((a) => a.id === d.id)
    if (fresh) { draft.value = clone(fresh); original.value = JSON.stringify(fresh); slugTouched.value = true }
    notify(d.published ? 'Saved. The article is live on the website.' : 'Draft saved. It is not visible on the website.')
  } catch (e) { notify(e.message, 'error') } finally { busy.value = false }
}

async function remove(a) {
  if (!window.confirm(`Delete “${a.title}”? This cannot be undone.`)) return
  try {
    await save('insights', (state.content.insights || []).filter((x) => x.id !== a.id))
    if (draft.value?.id === a.id) draft.value = null
    notify('Article deleted.')
  } catch (e) { notify(e.message, 'error') }
}

const onKey = (e) => {
  if (draft.value && (e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); commit() }
}
const onLeave = (e) => { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('beforeunload', onLeave)
  if (props.start === 'new') open()
})
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', onLeave) })
defineExpose({ dirty, close })
</script>

<template>
  <!-- list -->
  <section v-if="!draft">
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Resources</p>
        <h1>Articles &amp; insights</h1>
        <p>Write, edit and publish articles. Published articles appear on the Resources page straight away.</p>
      </div>
      <div class="adm-head__actions"><button class="ab ab--grad" @click="open()"><Icon name="plus" /> New article</button></div>
    </header>
    <div class="adm-card">
      <div class="adm-toolbar">
        <input v-model="q" class="ai" type="search" placeholder="Search articles…" aria-label="Search articles" />
        <div class="adm-tabs" role="tablist">
          <button :class="{ 'is-on': show === 'all' }" @click="show = 'all'">All {{ counts.all }}</button>
          <button :class="{ 'is-on': show === 'live' }" @click="show = 'live'">Published {{ counts.live }}</button>
          <button :class="{ 'is-on': show === 'draft' }" @click="show = 'draft'">Drafts {{ counts.draft }}</button>
        </div>
      </div>
      <ul v-if="shown.length" class="al">
        <li v-for="a in shown" :key="a.id" class="al__row">
          <img v-if="a.image" class="al__thumb" :src="asset(a.image)" alt="" loading="lazy" />
          <span v-else class="al__thumb" />
          <button class="al__main" style="text-align: left" @click="open(a)">
            <span class="al__title">{{ a.title }}</span>
            <span class="al__meta"><span :class="['pill', a.published ? 'pill--on' : 'pill--off']">{{ a.published ? 'Published' : 'Draft' }}</span>{{ a.category }} · {{ formatDate(a.date) }}</span>
          </button>
          <div class="al__actions">
            <a v-if="a.published" class="ab ab--ghost ab--icon" :href="`${$config.app.baseURL}resources/${a.slug}`" target="_blank" title="View on website" aria-label="View on website"><Icon name="arrow-up-right" /></a>
            <button class="ab ab--ghost ab--icon" title="Edit" aria-label="Edit" @click="open(a)"><Icon name="pen" /></button>
            <button class="ab ab--ghost ab--icon ab--danger" title="Delete" aria-label="Delete" @click="remove(a)"><Icon name="trash" /></button>
          </div>
        </li>
      </ul>
      <div v-else class="adm-empty"><Icon name="doc" /><strong>No articles found</strong>Try another search, or write a new article.</div>
    </div>
  </section>

  <!-- editor -->
  <section v-else>
    <header class="adm-head">
      <div>
        <button class="ab ab--ghost ab--sm" style="margin: 0 0 10px -12px" @click="close"><Icon name="arrow-left" /> All articles</button>
        <h1>{{ isNew ? 'New article' : 'Edit article' }}</h1>
      </div>
      <div class="adm-head__actions">
        <span v-if="dirty" class="pill pill--off">Unsaved changes</span>
        <template v-if="draft.published">
          <button class="ab" :class="{ 'is-busy': busy }" @click="commit(false)">Unpublish</button>
          <button class="ab ab--grad" :class="{ 'is-busy': busy }" @click="commit(true)"><Icon name="check" /> Save changes</button>
        </template>
        <template v-else>
          <button class="ab" :class="{ 'is-busy': busy }" @click="commit(false)">Save draft</button>
          <button class="ab ab--grad" :class="{ 'is-busy': busy }" @click="commit(true)"><Icon name="arrow-up-right" /> Publish</button>
        </template>
      </div>
    </header>
    <div class="adm-cols">
      <div class="adm-card" style="display: flex; flex-direction: column; gap: 16px">
        <label class="af af--title"><span>Title</span><input v-model="draft.title" placeholder="A clear, specific headline" maxlength="200" /></label>
        <div class="af"><span class="af__label">Article</span><AdminRichText v-model="draft.body" /></div>
      </div>
      <aside style="display: flex; flex-direction: column; gap: 18px">
        <div class="adm-card" style="display: flex; flex-direction: column; gap: 14px">
          <p class="adm-card__title" style="margin: 0">Details <span :class="['pill', draft.published ? 'pill--on' : 'pill--off']">{{ draft.published ? 'Published' : 'Draft' }}</span></p>
          <label class="af"><span>Date</span><input v-model="draft.date" type="date" /></label>
          <label class="af">
            <span>Category</span>
            <input v-model="draft.category" list="adm-cats" maxlength="40" />
            <datalist id="adm-cats"><option v-for="c in categories" :key="c" :value="c" /></datalist>
            <small>Pick one or type a new category. It becomes a filter on the Resources page.</small>
          </label>
          <label class="af"><span>Author</span><input v-model="draft.author" maxlength="80" /></label>
          <label class="af">
            <span>Web address</span>
            <input v-model="draft.slug" maxlength="100" @input="slugTouched = true" @blur="draft.slug = slugify(draft.slug || draft.title)" />
            <small>{{ siteUrl }}{{ draft.slug || '…' }}</small>
          </label>
        </div>
        <div class="adm-card" style="display: flex; flex-direction: column; gap: 14px">
          <AdminImageField v-model="draft.image" label="Cover image" hint="Landscape photos work best (at least 1600 px wide). It is also the preview image when the article is shared." />
          <label class="af">
            <span>Summary</span>
            <textarea v-model="draft.excerpt" maxlength="320" rows="4" placeholder="Leave empty to use the opening lines" />
            <small>Shown on article cards and in Google results. {{ 320 - (draft.excerpt || '').length }} characters left.</small>
          </label>
        </div>
        <button v-if="!isNew" class="ab ab--danger" @click="remove(draft)"><Icon name="trash" /> Delete article</button>
      </aside>
    </div>
  </section>
</template>
