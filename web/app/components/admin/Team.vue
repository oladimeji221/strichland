<script setup>
// Team: profiles, photos, order and visibility.
import { clone } from '~/composables/useAdmin'

const { state, save, notify } = useAdmin()
const groups = ['Partners', 'Lawyers', 'Operations']
const team = computed(() => state.content?.team || [])
const byGroup = computed(() => groups.map((g) => ({ name: g, people: team.value.filter((m) => m.group === g) })))

const edit = ref(null)
const original = ref('')
const focusText = ref('')
const busy = ref(false)
const isNew = computed(() => edit.value && !team.value.some((m) => m.id === edit.value.id))

function open(m, group = 'Lawyers') {
  edit.value = m ? clone(m) : { id: '', name: '', role: '', group, photo: '', bio: '', focus: [], email: '', linkedin: '', hidden: false }
  focusText.value = (edit.value.focus || []).join(', ')
  original.value = JSON.stringify(edit.value) + focusText.value
}
function close() {
  if (edit.value && JSON.stringify(edit.value) + focusText.value !== original.value && !window.confirm('Discard your changes to this profile?')) return
  edit.value = null
}

async function persist(list, message) {
  busy.value = true
  try { await save('team', list); notify(message); return true } catch (e) { notify(e.message, 'error'); return false } finally { busy.value = false }
}

async function commit() {
  const m = edit.value
  if (!m.name.trim()) return notify('Enter the person’s name.', 'error')
  m.focus = focusText.value.split(',').map((s) => s.trim()).filter(Boolean)
  const list = clone(team.value)
  const i = m.id ? list.findIndex((x) => x.id === m.id) : -1
  if (i >= 0) list[i] = m
  else {
    // new people go to the end of their group
    const last = list.map((x) => x.group).lastIndexOf(m.group)
    list.splice(last + 1, 0, m)
  }
  if (await persist(list, isNew.value ? `${m.name} added to the team.` : 'Profile saved.')) edit.value = null
}

async function move(m, dir) {
  const list = clone(team.value)
  const peers = list.filter((x) => x.group === m.group)
  const j = peers.findIndex((x) => x.id === m.id) + dir
  if (j < 0 || j >= peers.length) return
  const a = list.findIndex((x) => x.id === m.id)
  const b = list.findIndex((x) => x.id === peers[j].id);
  [list[a], list[b]] = [list[b], list[a]]
  await persist(list, 'Order updated.')
}

async function toggle(m) {
  const list = clone(team.value)
  const t = list.find((x) => x.id === m.id)
  t.hidden = !t.hidden
  await persist(list, t.hidden ? `${m.name} is now hidden from the website.` : `${m.name} is visible on the website.`)
}

async function remove(m) {
  if (!window.confirm(`Remove ${m.name} from the team? This cannot be undone. To keep the profile for later, hide it instead.`)) return
  if (await persist(team.value.filter((x) => x.id !== m.id), `${m.name} removed.`)) edit.value = null
}

const onEsc = (e) => { if (e.key === 'Escape' && edit.value) close() }
onMounted(() => window.addEventListener('keydown', onEsc))
onBeforeUnmount(() => window.removeEventListener('keydown', onEsc))
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ People</p>
        <h1>Team</h1>
        <p>Add people, update roles and photos, and set the order they appear on the Team page.</p>
      </div>
      <div class="adm-head__actions"><button class="ab ab--grad" @click="open()"><Icon name="plus" /> Add person</button></div>
    </header>

    <div class="adm-card">
      <template v-for="g in byGroup" :key="g.name">
        <p class="al__group">{{ g.name }} · {{ g.people.length }}</p>
        <ul class="al">
          <li v-for="(m, i) in g.people" :key="m.id" class="al__row" :style="{ opacity: m.hidden ? 0.55 : 1 }">
            <img v-if="m.photo" class="al__thumb al__thumb--round" :src="asset(m.photo)" alt="" loading="lazy" style="object-position: top" />
            <span v-else class="al__thumb al__thumb--round" />
            <button class="al__main" style="text-align: left" @click="open(m)">
              <span class="al__title">{{ m.name }}</span>
              <span class="al__meta">{{ m.role }}<span v-if="m.hidden" class="pill pill--off">Hidden</span></span>
            </button>
            <div class="al__actions">
              <button class="ab ab--ghost ab--icon" :disabled="i === 0 || busy" title="Move up" aria-label="Move up" @click="move(m, -1)"><Icon name="up" /></button>
              <button class="ab ab--ghost ab--icon" :disabled="i === g.people.length - 1 || busy" title="Move down" aria-label="Move down" @click="move(m, 1)"><Icon name="down" /></button>
              <button class="ab ab--ghost ab--icon" :disabled="busy" :title="m.hidden ? 'Show on website' : 'Hide from website'" :aria-label="m.hidden ? 'Show on website' : 'Hide from website'" @click="toggle(m)"><Icon :name="m.hidden ? 'eye-off' : 'eye'" /></button>
              <button class="ab ab--ghost ab--icon" title="Edit" aria-label="Edit" @click="open(m)"><Icon name="pen" /></button>
            </div>
          </li>
        </ul>
        <button class="ab ab--ghost ab--sm" style="margin: 6px 0 0 4px" @click="open(null, g.name)"><Icon name="plus" /> Add to {{ g.name }}</button>
      </template>
    </div>

    <Teleport to="body">
      <Transition name="sheet">
        <div v-if="edit">
          <div class="sheet-bg" @click="close" />
          <div class="sheet" role="dialog" aria-modal="true" :aria-label="isNew ? 'Add person' : 'Edit profile'">
            <div class="sheet__head">
              <h2>{{ isNew ? 'Add person' : edit.name }}</h2>
              <button class="ab ab--ghost ab--icon" aria-label="Close" @click="close"><Icon name="close" /></button>
            </div>
            <div class="sheet__body">
              <div class="adm-grid adm-grid--2" style="grid-template-columns: 200px 1fr">
                <AdminImageField v-model="edit.photo" kind="team" label="Photo" ratio="4 / 5" />
                <div style="display: flex; flex-direction: column; gap: 14px">
                  <label class="af"><span>Full name</span><input v-model="edit.name" maxlength="120" required /></label>
                  <label class="af"><span>Role / title</span><input v-model="edit.role" maxlength="80" placeholder="e.g. Senior Associate" /></label>
                  <label class="af"><span>Section</span><select v-model="edit.group"><option v-for="g in groups" :key="g">{{ g }}</option></select></label>
                </div>
              </div>
              <label class="af">
                <span>Focus areas</span>
                <input v-model="focusText" placeholder="e.g. Dispute Resolution, Energy, Real Estate" />
                <small>Separate with commas. Used to show the right lawyers on each practice-area page.</small>
              </label>
              <label class="af">
                <span>Biography</span>
                <textarea v-model="edit.bio" rows="10" maxlength="8000" />
                <small>Leave a blank line between paragraphs.</small>
              </label>
              <div class="adm-grid adm-grid--2">
                <label class="af"><span>Email (optional)</span><input v-model="edit.email" type="email" maxlength="160" /></label>
                <label class="af"><span>LinkedIn (optional)</span><input v-model="edit.linkedin" type="url" placeholder="https://www.linkedin.com/in/…" /></label>
              </div>
              <label class="switch"><input v-model="edit.hidden" type="checkbox" /><span class="switch__track" /> Hide this profile from the website</label>
            </div>
            <div class="sheet__foot">
              <button v-if="!isNew" class="ab ab--danger" @click="remove(edit)"><Icon name="trash" /> Remove</button><span v-else />
              <div class="af-row">
                <button class="ab" @click="close">Cancel</button>
                <button class="ab ab--primary" :class="{ 'is-busy': busy }" @click="commit"><Icon name="check" /> {{ isNew ? 'Add to team' : 'Save profile' }}</button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>
