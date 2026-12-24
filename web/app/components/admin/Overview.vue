<script setup>
// Landing view: what is on the site and the common tasks.
const emit = defineEmits(['go'])
const { state } = useAdmin()
const c = computed(() => state.content || {})
const tiles = computed(() => {
  const ins = c.value.insights || []
  const team = c.value.team || []
  const jobs = c.value.jobs || []
  return [
    { k: 'articles', icon: 'doc', n: ins.filter((a) => a.published).length, label: 'Published articles', sub: `${ins.filter((a) => !a.published).length} drafts` },
    { k: 'team', icon: 'users', n: team.filter((m) => !m.hidden).length, label: 'People on the team page', sub: `${team.filter((m) => m.hidden).length} hidden` },
    { k: 'jobs', icon: 'briefcase', n: jobs.filter((j) => j.open).length, label: 'Open roles', sub: `${jobs.length} in total` },
    { k: 'inbox', icon: 'inbox', n: state.unread, label: 'Unread messages', sub: state.pendingComments ? `+ ${state.pendingComments} comment${state.pendingComments === 1 ? '' : 's'} to approve` : 'Enquiries & applications' },
  ]
})
const recent = computed(() => [...(c.value.insights || [])].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4))
const hello = (() => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
})()
const updated = computed(() => c.value.updated ? new Date(c.value.updated).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '')
</script>

<template>
  <section>
    <header class="adm-head">
      <div>
        <p class="adm-head__eyebrow">§ Overview</p>
        <h1>{{ hello }}.</h1>
        <p>Everything you change here shows on strichlandlp.com as soon as you save.<template v-if="updated"> Last change: {{ updated }}.</template></p>
      </div>
      <div class="adm-head__actions">
        <a class="ab" :href="$config.app.baseURL" target="_blank"><Icon name="arrow-up-right" /> View website</a>
        <button class="ab ab--grad" @click="emit('go', 'articles', 'new')"><Icon name="pen" /> Write an article</button>
      </div>
    </header>

    <div class="tiles">
      <button v-for="t in tiles" :key="t.k" class="tile" @click="emit('go', t.k)">
        <Icon :name="t.icon" />
        <strong>{{ t.n }}</strong>
        <span>{{ t.label }}</span>
        <small>{{ t.sub }}</small>
      </button>
    </div>

    <div class="adm-grid adm-grid--2" style="align-items: start; margin-top: 18px">
      <div class="adm-card">
        <p class="adm-card__title">Latest articles <button class="ab ab--sm ab--ghost" @click="emit('go', 'articles')">All <Icon name="arrow" /></button></p>
        <ul class="al">
          <li v-for="a in recent" :key="a.id" class="al__row">
            <img v-if="a.image" class="al__thumb" :src="asset(a.image)" alt="" loading="lazy" />
            <span class="al__main"><span class="al__title">{{ a.title }}</span><span class="al__meta">{{ formatDate(a.date) }} · {{ a.published ? 'Published' : 'Draft' }}</span></span>
          </li>
        </ul>
      </div>
      <div class="adm-card">
        <p class="adm-card__title">Quick tasks</p>
        <div class="tasks">
          <button @click="emit('go', 'articles', 'new')"><Icon name="pen" /><span><strong>Publish an article</strong>Write it here, add a cover image, press Publish.</span></button>
          <button @click="emit('go', 'team')"><Icon name="users" /><span><strong>Update the team</strong>New hire, new title or a fresh photo.</span></button>
          <button @click="emit('go', 'jobs')"><Icon name="briefcase" /><span><strong>Advertise a role</strong>Candidates apply with a CV on the Careers page.</span></button>
          <button @click="emit('go', 'contact')"><Icon name="phone" /><span><strong>Change contact details</strong>Phone numbers, WhatsApp, email and offices.</span></button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.tile { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: flex-start; text-align: left; gap: 2px; padding: 20px 22px; border-radius: 16px; background: var(--night); color: #e2ece7; transition: transform 0.3s var(--ease); }
.tile::after { content: ''; position: absolute; right: -40px; top: -40px; width: 140px; height: 140px; border-radius: 50%; border: 1px solid rgba(168, 208, 62, 0.25); }
.tile:hover { transform: translateY(-3px); }
.tile svg { width: 22px; height: 22px; color: var(--lime); margin-bottom: 14px; }
.tile strong { font-family: var(--f-serif); font-weight: 400; font-size: 52px; line-height: 1; color: #fff; }
.tile span { font-size: 14px; }
.tile small { font-size: 12.5px; color: var(--muted-d); }
.tasks { display: flex; flex-direction: column; gap: 8px; }
.tasks button { display: flex; gap: 14px; align-items: flex-start; text-align: left; padding: 14px; border-radius: 12px; border: 1px solid var(--line); transition: border-color 0.2s, background 0.2s; }
.tasks button:hover { border-color: var(--green); background: rgba(31, 157, 120, 0.04); }
.tasks svg { width: 20px; height: 20px; color: var(--green); flex-shrink: 0; margin-top: 2px; }
.tasks span { display: flex; flex-direction: column; font-size: 13.5px; color: var(--muted); }
.tasks strong { color: var(--ink); font-size: 15px; font-weight: 600; }
@media (max-width: 1100px) { .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
