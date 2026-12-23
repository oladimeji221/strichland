<script setup>
// Password and backups.
const { api, setSession, notify } = useAdmin()
const current = ref('')
const next = ref('')
const confirm = ref('')
const busy = ref(false)

async function change() {
  if (next.value.length < 10) return notify('Use at least 10 characters for the new password.', 'error')
  if (next.value !== confirm.value) return notify('The two new passwords do not match.', 'error')
  busy.value = true
  try {
    setSession(await api('password', { method: 'POST', body: { current: current.value, new: next.value } }))
    current.value = next.value = confirm.value = ''
    notify('Password changed.')
  } catch (e) { notify(e.message, 'error') } finally { busy.value = false }
}
const backup = computed(() => apiUrl('admin.php?action=export'))
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Account</p>
        <h1>Account &amp; backup</h1>
      </div>
    </header>
    <div class="adm-grid adm-grid--2" style="align-items: start">
      <form class="adm-card" style="display: flex; flex-direction: column; gap: 14px" @submit.prevent="change">
        <p class="adm-card__title" style="margin: 0">Change password</p>
        <label class="af"><span>Current password</span><input v-model="current" type="password" autocomplete="current-password" required /></label>
        <label class="af"><span>New password</span><input v-model="next" type="password" autocomplete="new-password" minlength="10" required /><small>At least 10 characters. A short sentence is easy to remember and hard to guess.</small></label>
        <label class="af"><span>Type it again</span><input v-model="confirm" type="password" autocomplete="new-password" minlength="10" required /></label>
        <div><button class="ab ab--primary" :class="{ 'is-busy': busy }" type="submit"><Icon name="key" /> Update password</button></div>
      </form>
      <div class="adm-card" style="display: flex; flex-direction: column; gap: 14px">
        <p class="adm-card__title" style="margin: 0">Backup</p>
        <p style="margin: 0; color: var(--ink-2)">Download everything edited in this dashboard (articles, team, roles, contact details) as one file. Keep a copy every month or before big changes.</p>
        <div><a class="ab" :href="backup"><Icon name="download" /> Download backup</a></div>
        <p class="adm-note" style="margin: 0"><Icon name="key" />For security you are signed out automatically after 4 hours without activity. Always sign out on shared computers.</p>
      </div>
    </div>
  </section>
</template>
