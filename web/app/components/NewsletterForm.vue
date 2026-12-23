<script setup>
const email = ref('')
const trap = ref('')
const state = ref('idle') // idle | sending | done | error
const error = ref('')

async function submit() {
  if (state.value === 'sending') return
  state.value = 'sending'
  error.value = ''
  try {
    const res = await fetch(apiUrl('subscribe.php'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, website: trap.value }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
    state.value = 'done'
  } catch (e) {
    error.value = e.message
    state.value = 'error'
  }
}
</script>

<template>
  <form class="nl" @submit.prevent="submit">
    <p v-if="state === 'done'" class="nl__done" role="status"><Icon name="check" /> You're subscribed. Thank you.</p>
    <template v-else>
      <label class="sr-only" for="nl-email">Email address</label>
      <input id="nl-email" v-model.trim="email" type="email" required autocomplete="email" placeholder="Your email address" class="nl__input" />
      <input v-model="trap" type="text" name="website" tabindex="-1" autocomplete="off" class="nl__trap" aria-hidden="true" />
      <button class="nl__btn" :disabled="state === 'sending'" aria-label="Subscribe"><Icon name="arrow" /></button>
    </template>
    <p v-if="error" class="nl__err" role="alert">{{ error }}</p>
  </form>
</template>

<style scoped>
.nl { position: relative; display: flex; align-items: center; border-bottom: 1px solid rgba(255, 255, 255, 0.25); max-width: 440px; flex-wrap: wrap; }
.nl:focus-within { border-color: var(--lime); }
.nl__input { flex: 1; min-width: 0; background: none; border: 0; outline: 0; padding: 16px 0; font-size: 17px; color: #fff; }
.nl__input::placeholder { color: rgba(255, 255, 255, 0.45); }
.nl__trap { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
.nl__btn { width: 46px; height: 46px; border-radius: 50%; background: var(--grad); color: var(--night); display: grid; place-items: center; transition: transform 0.4s var(--ease); }
.nl__btn:hover { transform: rotate(-45deg); }
.nl__btn svg { width: 18px; height: 18px; }
.nl__done { display: flex; align-items: center; gap: 10px; color: var(--lime); padding: 16px 0; margin: 0; }
.nl__done svg { width: 18px; height: 18px; }
.nl__err { width: 100%; margin: 8px 0 0; color: #ffb4a8; font-size: 14px; }
</style>
