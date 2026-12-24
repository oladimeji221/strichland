<script setup>
import { careers } from '~/content/firm'
import { workspace, study, creche } from '~/content/images'
usePage({
  title: 'Legal Careers in Lagos | Strichland Law Practice',
  description: 'Build your legal career at Strichland Law Practice, Ikeja GRA: a meritocracy with mentorship, HMO, pension and real work from day one. See open roles and apply.',
  path: '/careers',
  crumbs: [{ name: 'Careers', path: '/careers' }],
})
const site = useSite()
const jobs = computed(() => site.value.jobs || [])
const pad = (n) => String(n).padStart(2, '0')
</script>

<template>
  <div>
    <PageHero eyebrow="Careers" :crumbs="[{ name: 'Careers' }]" :lead="careers.intro">
      <span class="ln"><span>Building tomorrow's</span></span><span class="ln"><span><em>legal leaders.</em></span></span>
      <template #after><a href="#apply" class="btn btn--grad cr__cta" v-reveal="200">Apply now <Icon name="arrow" /></a></template>
    </PageHero>

    <section class="section">
      <div class="wrap">
        <p class="eyebrow" v-reveal>How we stand out</p>
        <div class="cr__stand">
          <article v-for="(s, i) in careers.standOut" :key="s.title" v-reveal="i * 100">
            <span class="cr__n serif">{{ pad(i + 1) }}</span>
            <h2 class="h3">{{ s.title }}</h2>
            <p>{{ s.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section--tight cr__photos">
      <div class="wrap cr__ph">
        <figure class="media" v-reveal:clip><img :src="workspace" alt="Open-plan workspace" loading="lazy" width="1024" height="846" /></figure>
        <figure class="media" v-reveal:clip="100"><img :src="study" alt="Study booths" loading="lazy" width="1024" height="847" /></figure>
        <figure class="media" v-reveal:clip="200"><img :src="creche" alt="A room in the office" loading="lazy" width="1024" height="846" /></figure>
      </div>
    </section>

    <section class="section paper">
      <LawArt name="quill" class="la-l la-m" />
      <div class="wrap">
        <p class="eyebrow" v-reveal>Why work with us</p>
        <div class="cr__ben">
          <div v-for="(b, i) in careers.benefits" :key="b.title" class="cr__benc" v-reveal="i * 100">
            <h3>{{ b.title }}</h3>
            <ul><li v-for="it in b.items" :key="it"><Icon name="check" />{{ it }}</li></ul>
          </div>
        </div>
      </div>
    </section>

    <section id="apply" class="section cr__apply">
      <LawArt name="gavel" class="la-l la-b" />
      <div class="wrap cr__ag">
        <div>
          <p class="eyebrow" v-reveal>Open roles</p>
          <h2 class="lines" v-reveal><span class="ln"><span>Current</span></span><span class="ln"><span><em>opportunities.</em></span></span></h2>
          <div v-if="jobs.length" class="cr__jobs">
            <article v-for="j in jobs" :key="j.id" class="cr__job" v-reveal>
              <p class="mono">{{ j.type }} · {{ j.location }}</p>
              <h3>{{ j.title }}</h3>
              <p v-if="j.summary">{{ j.summary }}</p>
            </article>
          </div>
          <p v-else class="lead cr__none" v-reveal>There are no advertised openings right now, but we welcome brilliant and exceptional people and review CVs on a rolling basis. Send yours using the form.</p>
        </div>
        <div class="cr__form" v-reveal>
          <p class="eyebrow">Submit your CV</p>
          <EnquiryForm type="application" :roles="jobs" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cr__cta { margin-top: 40px; }
.cr__stand { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 4vw, 60px); }
.cr__stand article { border-top: 1px solid var(--line); padding-top: 28px; }
.cr__n { display: block; font-size: 60px; line-height: 1; margin-bottom: 22px; background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.cr__stand h2 { margin-bottom: 14px; }
.cr__stand p { color: var(--ink-2); }
.cr__photos { padding-top: 0; }
.cr__ph { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 18px; }
.cr__ph .media { aspect-ratio: 4 / 3; }
.cr__ph .media:nth-child(2) { margin-top: 50px; }
.cr__ben { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.cr__benc { padding: 32px; border-radius: var(--radius); background: var(--ivory); }
.cr__benc h3 { margin-bottom: 20px; }
.cr__benc ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.cr__benc li { display: flex; gap: 12px; align-items: flex-start; color: var(--ink-2); }
.cr__benc svg { width: 18px; height: 18px; color: var(--green); flex-shrink: 0; margin-top: 4px; }
.cr__ag { display: grid; grid-template-columns: 1fr 1.15fr; gap: clamp(40px, 6vw, 100px); align-items: start; }
.cr__ag h2 { margin-bottom: 36px; }
.cr__jobs { display: grid; gap: 14px; }
.cr__job { padding: 24px; border-radius: var(--radius); border: 1px solid var(--line); background: var(--white); }
.cr__job .mono { color: var(--green); margin-bottom: 6px; font-size: 11px; }
.cr__job h3 { margin-bottom: 8px; }
.cr__job p:last-child { margin: 0; color: var(--ink-2); }
.cr__form { padding: clamp(26px, 3.4vw, 48px); border-radius: 24px; background: var(--white); border: 1px solid var(--line); }
@media (max-width: 1000px) {
  .cr__stand, .cr__ben, .cr__ag { grid-template-columns: 1fr; }
  .cr__ph { grid-template-columns: 1fr 1fr; }
  .cr__ph .media:nth-child(3) { display: none; }
}
</style>
