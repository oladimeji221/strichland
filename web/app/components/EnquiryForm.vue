<script setup>
// Consultation request (type="enquiry") or job application (type="application", with CV).
// Posts to api/contact.php, which saves it to the dashboard inbox and emails the firm.
import { practiceAreas } from '~/content/firm'

const props = defineProps({
  type: { type: String, default: 'enquiry' },
  roles: { type: Array, default: () => [] },
  preset: { type: String, default: '' },
})
const isApp = props.type === 'application'
const form = reactive({ name: '', email: '', phone: '', topic: props.preset, message: '', website: '', consent: false })
const cv = ref(null)
const cvName = ref('')
const state = ref('idle')
const error = ref('')
const topics = isApp
  ? [...props.roles.map((r) => r.title), 'General application']
  : [...practiceAreas.map((a) => a.title), 'Litigation & dispute resolution', 'Something else']

const onFile = (e) => {
  const f = e.target.files?.[0]
  cv.value = f || null
  cvName.value = f ? f.name : ''
}

async function submit() {
  if (state.value === 'sending') return
  error.value = ''
  if (!form.consent) { error.value = 'Please confirm you have read the privacy policy.'; return }
  state.value = 'sending'
  const fd = new FormData()
  fd.append('type', props.type)
  for (const k of ['name', 'email', 'phone', 'topic', 'message', 'website']) fd.append(k, form[k])
  if (cv.value) fd.append('cv', cv.value)
  try {
    const res = await fetch(apiUrl('contact.php'), { method: 'POST', body: fd })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again or call us.')
    state.value = 'done'
  } catch (e) {
    error.value = e.message === 'Failed to fetch' ? 'We could not reach the server. Please check your connection, or call us.' : e.message
    state.value = 'idle'
  }
}
</script>

<template>
  <div class="ef">
    <div v-if="state === 'done'" class="ef__done" role="status">
      <span class="ef__tick"><Icon name="check" /></span>
      <p class="ef__done-t">{{ isApp ? 'Application received.' : 'Thank you — we have your request.' }}</p>
      <p class="muted">{{ isApp ? 'We review CVs on a rolling basis and will be in touch if there is a fit.' : 'A member of our team will contact you shortly, usually within one working day.' }}</p>
    </div>
    <form v-else novalidate @submit.prevent="submit">
      <div class="ef__grid">
        <label class="ef__f"><span>Full name *</span><input v-model.trim="form.name" required autocomplete="name" /></label>
        <label class="ef__f"><span>Email *</span><input v-model.trim="form.email" type="email" required autocomplete="email" /></label>
        <label class="ef__f"><span>Phone</span><input v-model.trim="form.phone" type="tel" autocomplete="tel" /></label>
        <label class="ef__f">
          <span>{{ isApp ? 'Role' : 'Type of matter' }}</span>
          <select v-model="form.topic">
            <option value="">{{ isApp ? 'Choose a role' : 'Choose an area' }}</option>
            <option v-for="t in topics" :key="t" :value="t">{{ t }}</option>
          </select>
        </label>
        <label class="ef__f ef__f--full">
          <span>{{ isApp ? 'A short note about you' : 'How can we help? *' }}</span>
          <textarea v-model.trim="form.message" rows="5" :required="!isApp" :placeholder="isApp ? 'Your experience, interests and when you could start' : 'A brief outline of your matter. Please do not include confidential details yet.'" />
        </label>
        <label v-if="isApp" class="ef__file ef__f--full">
          <input type="file" accept=".pdf,.doc,.docx" @change="onFile" />
          <Icon name="upload" />
          <span>{{ cvName || 'Attach your CV (PDF or Word, up to 8 MB)' }}</span>
        </label>
      </div>
      <input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" class="ef__trap" aria-hidden="true" />
      <label class="ef__consent">
        <input v-model="form.consent" type="checkbox" />
        <span>I agree that Strichland Law Practice may use these details to respond to me, as set out in the <NuxtLink to="/privacy-policy">privacy policy</NuxtLink>.</span>
      </label>
      <p v-if="error" class="ef__err" role="alert">{{ error }}</p>
      <button class="btn btn--grad ef__submit" :disabled="state === 'sending'">
        {{ state === 'sending' ? 'Sending…' : isApp ? 'Submit application' : 'Request consultation' }} <Icon name="arrow" />
      </button>
    </form>
  </div>
</template>

<style scoped>
.ef__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.ef__f { display: flex; flex-direction: column; gap: 8px; }
.ef__f--full { grid-column: 1 / -1; }
.ef__f span { font-size: 13px; font-weight: 500; color: var(--ink-2); }
.ef__f input, .ef__f select, .ef__f textarea { width: 100%; padding: 15px 16px; border-radius: 12px; border: 1px solid var(--line); background: var(--white); font-size: 16px; outline: none; transition: border-color 0.3s, box-shadow 0.3s; }
.ef__f textarea { resize: vertical; min-height: 130px; }
.ef__f input:focus, .ef__f select:focus, .ef__f textarea:focus { border-color: var(--green); box-shadow: 0 0 0 4px rgba(31, 157, 120, 0.12); }
.ef__file { position: relative; display: flex; align-items: center; gap: 12px; padding: 18px; border: 1.5px dashed rgba(31, 157, 120, 0.45); border-radius: 12px; cursor: pointer; font-size: 15px; color: var(--ink-2); transition: background 0.3s; }
.ef__file:hover { background: var(--grad-soft); }
.ef__file input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.ef__file svg { width: 20px; height: 20px; color: var(--green); }
.ef__trap { position: absolute; left: -9999px; opacity: 0; width: 1px; height: 1px; }
.ef__consent { display: flex; gap: 12px; align-items: flex-start; margin: 22px 0 6px; font-size: 14px; color: var(--ink-2); }
.ef__consent input { margin-top: 4px; accent-color: var(--green); width: 16px; height: 16px; flex-shrink: 0; }
.ef__consent a { color: var(--green); text-decoration: underline; }
.ef__err { color: #b3261e; font-size: 14.5px; margin: 12px 0 0; }
.ef__submit { margin-top: 22px; }
.ef__submit:disabled { opacity: 0.7; cursor: wait; }
.ef__done { padding: 40px 0; }
.ef__tick { width: 64px; height: 64px; border-radius: 50%; background: var(--grad); color: var(--night); display: grid; place-items: center; margin-bottom: 24px; }
.ef__tick svg { width: 28px; height: 28px; }
.ef__done-t { font-size: 30px; letter-spacing: -0.03em; font-weight: 500; margin-bottom: 10px; }
@media (max-width: 640px) { .ef__grid { grid-template-columns: 1fr; } }
</style>
