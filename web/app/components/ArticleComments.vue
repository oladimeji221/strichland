<script setup>
// Comments under an article. New comments are held until approved in the dashboard.
const props = defineProps({ slug: { type: String, required: true } })
const list = ref([])
const form = reactive({ name: '', email: '', message: '', website: '' })
const state = ref('idle') // idle | sending | done
const error = ref('')

onMounted(async () => {
  try {
    const res = await fetch(apiUrl(`comments.php?slug=${encodeURIComponent(props.slug)}`))
    if (res.ok && (res.headers.get('content-type') || '').includes('json')) list.value = await res.json()
  } catch {}
})

async function submit() {
  error.value = ''
  if (!form.name || !form.email || form.message.length < 5) return (error.value = 'Please add your name, email and a comment.')
  state.value = 'sending'
  try {
    const res = await fetch(apiUrl('comments.php'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, slug: props.slug }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Your comment could not be sent. Please try again.')
    state.value = 'done'
  } catch (e) {
    error.value = e.message
    state.value = 'idle'
  }
}
const when = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
</script>

<template>
  <section class="cm" aria-labelledby="cm-title">
    <h2 id="cm-title" class="cm__title">{{ list.length ? `${list.length} ${list.length === 1 ? 'comment' : 'comments'}` : 'Comments' }}</h2>
    <ol v-if="list.length" class="cm__list">
      <li v-for="c in list" :key="c.id" class="cm__item">
        <span class="cm__avatar" aria-hidden="true">{{ initials(c.name) }}</span>
        <div>
          <p class="cm__meta"><strong>{{ c.name }}</strong><time :datetime="c.date">{{ when(c.date) }}</time></p>
          <p class="cm__text">{{ c.message }}</p>
        </div>
      </li>
    </ol>

    <div class="cm__form">
      <p class="cm__lead">{{ list.length ? 'Join the conversation' : 'Be the first to comment' }}</p>
      <div v-if="state === 'done'" class="cm__done" role="status"><Icon name="check" /> Thank you. Your comment will appear once it has been approved.</div>
      <form v-else novalidate @submit.prevent="submit">
        <div class="cm__grid">
          <label class="cm__f"><span>Name *</span><input v-model.trim="form.name" maxlength="80" autocomplete="name" required /></label>
          <label class="cm__f"><span>Email * <em>(not published)</em></span><input v-model.trim="form.email" type="email" maxlength="160" autocomplete="email" required /></label>
          <label class="cm__f cm__f--full"><span>Comment *</span><textarea v-model.trim="form.message" rows="4" maxlength="3000" required /></label>
        </div>
        <input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" class="cm__trap" aria-hidden="true" />
        <p v-if="error" class="cm__err" role="alert">{{ error }}</p>
        <div class="cm__foot">
          <small>Comments are reviewed before they appear. Please don't share confidential details about a legal matter here.</small>
          <button class="btn btn--grad" :disabled="state === 'sending'">{{ state === 'sending' ? 'Sending…' : 'Post comment' }} <Icon name="arrow" /></button>
        </div>
      </form>
    </div>
  </section>
</template>

<style scoped>
.cm { max-width: 720px; margin: 0 0 90px auto; }
.cm__title { font-size: clamp(24px, 2.2vw, 32px); letter-spacing: -0.015em; margin-bottom: 26px; }
.cm__list { list-style: none; margin: 0 0 40px; padding: 0; border-top: 1px solid var(--line); }
.cm__item { display: grid; grid-template-columns: 44px 1fr; gap: 16px; padding: 24px 0; border-bottom: 1px solid var(--line); }
.cm__avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--night); color: var(--lime); display: grid; place-items: center; font-size: 14px; font-weight: 600; }
.cm__meta { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; margin: 0 0 6px; }
.cm__meta time { font-size: 13.5px; color: var(--muted); }
.cm__text { margin: 0; white-space: pre-line; color: var(--ink-2); }
.cm__form { padding: clamp(22px, 3vw, 34px); border-radius: 18px; background: var(--white); border: 1px solid var(--line); }
.cm__lead { font-size: 19px; font-weight: 600; margin: 0 0 18px; }
.cm__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.cm__f { display: flex; flex-direction: column; gap: 7px; }
.cm__f--full { grid-column: 1 / -1; }
.cm__f span { font-size: 13px; font-weight: 500; color: var(--ink-2); }
.cm__f em { font-style: normal; color: var(--muted); font-weight: 400; }
.cm__f input, .cm__f textarea { width: 100%; padding: 13px 15px; border-radius: 12px; border: 1px solid var(--line); background: #fff; font-size: 16px; outline: none; transition: border-color 0.3s, box-shadow 0.3s; }
.cm__f textarea { resize: vertical; min-height: 110px; }
.cm__f input:focus, .cm__f textarea:focus { border-color: var(--green); box-shadow: 0 0 0 4px rgba(31, 157, 120, 0.12); }
.cm__trap { position: absolute; left: -9999px; opacity: 0; width: 1px; height: 1px; }
.cm__err { color: #b3261e; font-size: 14.5px; margin: 12px 0 0; }
.cm__foot { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-top: 18px; flex-wrap: wrap; }
.cm__foot small { flex: 1; min-width: 220px; color: var(--muted); font-size: 13px; line-height: 1.5; }
.cm__done { display: flex; gap: 12px; align-items: center; padding: 16px 18px; border-radius: 12px; background: var(--grad-soft); color: var(--ink); }
.cm__done svg { width: 20px; height: 20px; color: var(--green); flex-shrink: 0; }
@media (max-width: 640px) { .cm__grid { grid-template-columns: 1fr; } }
</style>
