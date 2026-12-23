<script setup>
// Contact details (used in the header, footer, contact page, WhatsApp/call buttons) and headline numbers.
import { clone } from '~/composables/useAdmin'

const { state, save, notify } = useAdmin()
const blank = { phone: '', phone2: '', whatsapp: '', email: '', offices: [], hours: '', socials: {} }
const c = ref({ ...blank, ...clone(state.content?.contact || {}) })
c.value.socials = { linkedin: '', instagram: '', x: '', facebook: '', ...c.value.socials }
const stats = ref(clone(state.content?.stats || []))
const snap = () => JSON.stringify([c.value, stats.value])
const saved = ref(snap())
const dirty = computed(() => snap() !== saved.value)
const busy = ref(false)

async function commit() {
  busy.value = true
  try {
    const contact = await save('contact', c.value)
    stats.value = clone(await save('stats', stats.value))
    c.value = { ...clone(contact), socials: { linkedin: '', instagram: '', x: '', facebook: '', ...contact.socials } }
    saved.value = snap()
    notify('Contact details saved. The website shows them now.')
  } catch (e) { notify(e.message, 'error') } finally { busy.value = false }
}
const waPreview = computed(() => {
  let d = String(c.value.whatsapp || '').replace(/\D/g, '')
  if (d.startsWith('0')) d = '234' + d.slice(1)
  return d ? `wa.me/${d}` : ''
})
defineExpose({ dirty })
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Settings</p>
        <h1>Contact details</h1>
        <p>These appear across the website: header, footer, Contact page and the WhatsApp and call buttons on every page.</p>
      </div>
      <div class="adm-head__actions">
        <span v-if="dirty" class="pill pill--off">Unsaved changes</span>
        <button class="ab ab--grad" :disabled="!dirty" :class="{ 'is-busy': busy }" @click="commit"><Icon name="check" /> Save changes</button>
      </div>
    </header>

    <div class="adm-card">
      <p class="adm-card__title">Phone, WhatsApp &amp; email</p>
      <div class="adm-grid">
        <label class="af"><span>Main phone</span><input v-model="c.phone" type="tel" placeholder="+234 901 729 1907" /><small>Used by the call button.</small></label>
        <label class="af"><span>Second phone (optional)</span><input v-model="c.phone2" type="tel" /></label>
        <label class="af"><span>WhatsApp number</span><input v-model="c.whatsapp" type="tel" placeholder="0901 729 1907" /><small>{{ waPreview ? `Chat link: ${waPreview}` : 'Leave empty to hide the WhatsApp button.' }}</small></label>
        <label class="af"><span>Email</span><input v-model="c.email" type="email" /></label>
        <label class="af adm-span"><span>Opening hours</span><input v-model="c.hours" maxlength="120" placeholder="Monday – Friday, 8:00 AM – 6:00 PM" /></label>
      </div>
    </div>

    <div class="adm-card">
      <p class="adm-card__title">Offices <button class="ab ab--sm" :disabled="c.offices.length >= 6" @click="c.offices.push({ label: '', address: '' })"><Icon name="plus" /> Add office</button></p>
      <div v-for="(o, i) in c.offices" :key="i" class="office">
        <label class="af"><span>Name</span><input v-model="o.label" maxlength="60" placeholder="Head Office" /></label>
        <label class="af"><span>Address</span><input v-model="o.address" maxlength="300" /></label>
        <div class="office__ctl">
          <button class="ab ab--ghost ab--icon" :disabled="i === 0" aria-label="Move up" title="Move up" @click="c.offices.splice(i - 1, 0, c.offices.splice(i, 1)[0])"><Icon name="up" /></button>
          <button class="ab ab--ghost ab--icon ab--danger" aria-label="Remove office" title="Remove office" @click="c.offices.splice(i, 1)"><Icon name="trash" /></button>
        </div>
      </div>
      <p class="adm-note" style="margin: 12px 0 0"><Icon name="pin" />The first office is the main address and is the one pinned on the Contact page map.</p>
    </div>

    <div class="adm-card">
      <p class="adm-card__title">Social media <small>Leave empty to hide an icon</small></p>
      <div class="adm-grid">
        <label class="af"><span>LinkedIn</span><input v-model="c.socials.linkedin" type="url" placeholder="https://" /></label>
        <label class="af"><span>Instagram</span><input v-model="c.socials.instagram" type="url" placeholder="https://" /></label>
        <label class="af"><span>X (Twitter)</span><input v-model="c.socials.x" type="url" placeholder="https://" /></label>
        <label class="af"><span>Facebook</span><input v-model="c.socials.facebook" type="url" placeholder="https://" /></label>
      </div>
    </div>

    <div class="adm-card">
      <p class="adm-card__title">Firm in numbers <button class="ab ab--sm" :disabled="stats.length >= 6" @click="stats.push({ value: 0, suffix: '', label: '' })"><Icon name="plus" /> Add</button></p>
      <p style="margin: -8px 0 16px; color: var(--muted); font-size: 14px">The counters on the home and About pages.</p>
      <div v-for="(s, i) in stats" :key="i" class="stat">
        <label class="af"><span>Number</span><input v-model.number="s.value" type="number" min="0" /></label>
        <label class="af"><span>After</span><input v-model="s.suffix" maxlength="4" placeholder="+" /></label>
        <label class="af"><span>Label</span><input v-model="s.label" maxlength="60" /></label>
        <button class="ab ab--ghost ab--icon ab--danger" aria-label="Remove" title="Remove" @click="stats.splice(i, 1)"><Icon name="trash" /></button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.office { display: grid; grid-template-columns: 200px 1fr auto; gap: 12px; align-items: end; }
.office + .office { margin-top: 12px; }
.office__ctl { display: flex; gap: 2px; padding-bottom: 4px; }
.stat { display: grid; grid-template-columns: 120px 80px 1fr auto; gap: 12px; align-items: end; }
.stat + .stat { margin-top: 12px; }
@media (max-width: 700px) {
  .office { grid-template-columns: 1fr; }
  .stat { grid-template-columns: 90px 70px 1fr; }
  .stat .ab { grid-column: 3; justify-self: end; }
}
</style>
