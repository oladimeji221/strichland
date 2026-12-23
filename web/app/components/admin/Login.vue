<script setup>
// Sign-in, and the one-time "choose your own password" step after first login.
const { state, api, setSession, loadContent, notify } = useAdmin()
const password = ref('')
const current = ref('')
const next = ref('')
const confirm = ref('')
const busy = ref(false)
const error = ref('')
const show = ref(false)

async function login() {
  error.value = ''
  busy.value = true
  try {
    setSession(await api('login', { method: 'POST', body: { password: password.value } }))
    if (state.mustChange) current.value = password.value
    else await loadContent()
    password.value = ''
  } catch (e) { error.value = e.message } finally { busy.value = false }
}

async function change() {
  error.value = ''
  if (next.value.length < 10) return (error.value = 'Use at least 10 characters for the new password.')
  if (next.value !== confirm.value) return (error.value = 'The two new passwords do not match.')
  busy.value = true
  try {
    setSession(await api('password', { method: 'POST', body: { current: current.value, new: next.value } }))
    await loadContent()
    notify('Password saved. Welcome to the dashboard.')
  } catch (e) { error.value = e.message } finally { busy.value = false }
}
</script>

<template>
  <div class="login">
    <div class="login__art" aria-hidden="true">
      <div class="login__rings"><i /><i /><i /></div>
      <p class="login__quote">Law. Strategy. <em>Results.</em></p>
    </div>
    <div class="login__panel">
      <Logo class="login__logo" />
      <template v-if="!state.mustChange">
        <h1>Website dashboard</h1>
        <p class="login__lead">Update resources, the team, open roles and contact details for strichlandlp.com.</p>
        <form @submit.prevent="login">
          <label class="af">
            <span>Password</span>
            <div class="login__pw">
              <input v-model="password" :type="show ? 'text' : 'password'" autocomplete="current-password" required autofocus />
              <button type="button" class="ab ab--ghost ab--icon" :aria-label="show ? 'Hide password' : 'Show password'" @click="show = !show"><Icon :name="show ? 'eye-off' : 'eye'" /></button>
            </div>
          </label>
          <p v-if="error" class="login__err" role="alert">{{ error }}</p>
          <button class="ab ab--primary login__go" :class="{ 'is-busy': busy }" type="submit">Sign in <Icon name="arrow" /></button>
        </form>
      </template>
      <template v-else>
        <h1>Choose your password</h1>
        <p class="login__lead">You signed in with the set-up password. Choose a private password of at least 10 characters before you continue. Keep it somewhere safe.</p>
        <form @submit.prevent="change">
          <label class="af"><span>New password</span><input v-model="next" type="password" autocomplete="new-password" minlength="10" required autofocus /></label>
          <label class="af"><span>Type it again</span><input v-model="confirm" type="password" autocomplete="new-password" minlength="10" required /></label>
          <p v-if="error" class="login__err" role="alert">{{ error }}</p>
          <button class="ab ab--primary login__go" :class="{ 'is-busy': busy }" type="submit">Save and continue <Icon name="arrow" /></button>
        </form>
      </template>
      <NuxtLink class="login__back" to="/"><Icon name="arrow-left" /> Back to the website</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.login { min-height: 100vh; display: grid; grid-template-columns: 1.1fr 1fr; }
.login__art { position: relative; overflow: hidden; background: radial-gradient(120% 90% at 20% 10%, #12302a 0%, var(--night) 60%); display: flex; align-items: flex-end; padding: 56px; }
.login__rings { position: absolute; inset: 0; display: grid; place-items: center; }
.login__rings i { position: absolute; border-radius: 50%; border: 1px solid rgba(168, 208, 62, 0.18); animation: ring 40s linear infinite; }
.login__rings i:nth-child(1) { width: 64vmin; height: 64vmin; border-style: dashed; }
.login__rings i:nth-child(2) { width: 46vmin; height: 46vmin; border-color: rgba(31, 157, 120, 0.35); animation-duration: 28s; animation-direction: reverse; border-top-color: var(--lime); }
.login__rings i:nth-child(3) { width: 82vmin; height: 82vmin; border-color: rgba(226, 236, 231, 0.07); }
@keyframes ring { to { transform: rotate(360deg); } }
.login__quote { position: relative; margin: 0; font-family: var(--f-serif); font-size: clamp(40px, 5vw, 72px); line-height: 1; color: #f3f1ea; }
.login__quote em { background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.login__panel { display: flex; flex-direction: column; justify-content: center; gap: 0; padding: clamp(28px, 6vw, 88px); max-width: 560px; width: 100%; margin: 0 auto; }
.login__logo { font-size: 40px; margin-bottom: 44px; }
h1 { font-family: var(--f-serif); font-weight: 400; font-size: 44px; line-height: 1.05; margin: 0 0 10px; }
.login__lead { color: var(--muted); margin: 0 0 28px; }
form { display: flex; flex-direction: column; gap: 16px; }
.login__pw { position: relative; }
.login__pw input { padding-right: 48px; }
.login__pw button { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); }
.login__err { margin: 0; color: #b42318; font-size: 14px; }
.login__go { height: 48px; margin-top: 6px; }
.login__back { display: inline-flex; align-items: center; gap: 8px; margin-top: 36px; font-size: 14px; color: var(--muted); }
.login__back svg { width: 16px; height: 16px; }
.login__back:hover { color: var(--ink); }
@media (max-width: 860px) {
  .login { grid-template-columns: 1fr; }
  .login__art { display: none; }
}
@media (prefers-reduced-motion: reduce) { .login__rings i { animation: none; } }
</style>
