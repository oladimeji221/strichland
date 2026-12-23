<script setup>
// Newsletter sign-ups from the website footer.
const { api, notify } = useAdmin()
const list = ref([])
const loading = ref(true)
const q = ref('')
const shown = computed(() => {
  const s = q.value.trim().toLowerCase()
  return [...list.value].reverse().filter((x) => !s || x.email.includes(s))
})
onMounted(async () => {
  try { list.value = await api('subscribers') } catch (e) { notify(e.message, 'error') } finally { loading.value = false }
})
async function remove(s) {
  if (!window.confirm(`Remove ${s.email} from the list?`)) return
  try { list.value = await api('unsubscribe', { method: 'POST', body: { email: s.email } }); notify('Removed.') } catch (e) { notify(e.message, 'error') }
}
const csv = computed(() => apiUrl('admin.php?action=subscribers&csv=1'))
const when = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Newsletter</p>
        <h1>Subscribers</h1>
        <p>People who signed up for updates. Download the list to import it into your email tool (Mailchimp, Brevo, Outlook…).</p>
      </div>
      <div class="adm-head__actions"><a class="ab ab--grad" :href="csv"><Icon name="download" /> Download CSV</a></div>
    </header>
    <div class="adm-card">
      <div class="adm-toolbar">
        <input v-model="q" class="ai" type="search" placeholder="Search emails…" aria-label="Search emails" />
        <span class="pill">{{ list.length }} {{ list.length === 1 ? 'subscriber' : 'subscribers' }}</span>
      </div>
      <ul v-if="shown.length" class="al">
        <li v-for="s in shown" :key="s.email" class="al__row">
          <span class="al__main"><span class="al__title" style="font-weight: 500">{{ s.email }}</span><span class="al__meta">Signed up {{ when(s.date) }}</span></span>
          <div class="al__actions"><button class="ab ab--ghost ab--icon ab--danger" aria-label="Remove" title="Remove" @click="remove(s)"><Icon name="trash" /></button></div>
        </li>
      </ul>
      <div v-else-if="!loading" class="adm-empty"><Icon name="mail" /><strong>No subscribers yet</strong>Sign-ups from the website footer appear here.</div>
    </div>
  </section>
</template>
