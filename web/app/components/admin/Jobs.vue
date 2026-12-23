<script setup>
// Careers: open roles shown on the Careers page. Closed roles stay here but are hidden.
import { clone } from '~/composables/useAdmin'

const { state, save, notify } = useAdmin()
const jobs = ref(clone(state.content?.jobs || []))
const saved = ref(JSON.stringify(jobs.value))
const dirty = computed(() => JSON.stringify(jobs.value) !== saved.value)
const busy = ref(false)

const add = () => jobs.value.unshift({ id: '', title: '', type: 'Full-time', location: 'Ikeja GRA, Lagos', summary: '', open: true })
const remove = (i) => { if (window.confirm('Delete this role?')) jobs.value.splice(i, 1) }

async function commit() {
  if (jobs.value.some((j) => !j.title.trim())) return notify('Every role needs a title.', 'error')
  busy.value = true
  try {
    jobs.value = clone(await save('jobs', jobs.value))
    saved.value = JSON.stringify(jobs.value)
    notify('Roles saved.')
  } catch (e) { notify(e.message, 'error') } finally { busy.value = false }
}
defineExpose({ dirty })
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Careers</p>
        <h1>Open roles</h1>
        <p>Roles marked open are listed on the Careers page, where candidates apply with their CV. Applications arrive in the Inbox.</p>
      </div>
      <div class="adm-head__actions">
        <button class="ab" @click="add"><Icon name="plus" /> Add role</button>
        <button class="ab ab--grad" :disabled="!dirty" :class="{ 'is-busy': busy }" @click="commit"><Icon name="check" /> Save roles</button>
      </div>
    </header>

    <div v-if="!jobs.length" class="adm-card adm-empty">
      <Icon name="briefcase" /><strong>No roles listed</strong>
      The Careers page invites speculative applications when no roles are open.
      <div style="margin-top: 16px"><button class="ab ab--primary" @click="add"><Icon name="plus" /> Add a role</button></div>
    </div>

    <div v-for="(j, i) in jobs" :key="i" class="adm-card">
      <div class="adm-card__title">
        <span>{{ j.title || 'New role' }}</span>
        <div class="af-row">
          <label class="switch"><input v-model="j.open" type="checkbox" /><span class="switch__track" /> {{ j.open ? 'Open' : 'Closed' }}</label>
          <button class="ab ab--ghost ab--icon ab--danger" aria-label="Delete role" title="Delete role" @click="remove(i)"><Icon name="trash" /></button>
        </div>
      </div>
      <div class="adm-grid">
        <label class="af adm-span"><span>Role title</span><input v-model="j.title" maxlength="120" placeholder="e.g. Associate, Dispute Resolution" /></label>
        <label class="af"><span>Type</span><input v-model="j.type" list="adm-job-types" maxlength="40" /></label>
        <label class="af"><span>Location</span><input v-model="j.location" maxlength="80" /></label>
        <label class="af adm-span"><span>Summary</span><textarea v-model="j.summary" rows="5" maxlength="2000" placeholder="What the role involves and who you are looking for (years of PQE, skills)." /></label>
      </div>
    </div>
    <datalist id="adm-job-types"><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option><option>NYSC</option></datalist>
  </section>
</template>
