<script setup>
import { practiceAreas, alsoAdvise, firm, whyUs, process } from '~/content/firm'
import { reception, boardroom } from '~/content/images'

usePage({
  title: 'Strichland Law Practice | Law Firm in Ikeja GRA, Lagos',
  description: 'Full-service Lagos law firm in Ikeja GRA: corporate, real estate, energy, employment, criminal, insolvency, healthcare and election law. Book a consultation.',
  path: '/',
})

const site = useSite()
const lead = computed(() => site.value.team.find((m) => m.group === 'Partners'))
const featured = computed(() => site.value.team.filter((m) => m.group === 'Lawyers').slice(0, 4))
const latest = computed(() => site.value.insights.slice(0, 3))
const member = ref(null)
const pad = (n) => String(n).padStart(2, '0')
</script>

<template>
  <div>
    <HeroBalance />

    <Marquee :items="practiceAreas.map((a) => a.short)" />

    <!-- the firm -->
    <section class="section intro">
      <LawArt name="portico" class="la-l la-b" />
      <div class="wrap intro__grid">
        <div>
          <p class="eyebrow" v-reveal>The firm</p>
          <ScrollWords :text="firm.statement" :highlight="['world-class', 'globally.']" />
        </div>
        <div class="intro__side">
          <figure class="media intro__img" v-reveal:clip><img :src="reception" alt="Reception at Strichland Law Practice, Ikeja GRA" loading="lazy" width="1024" height="846" /></figure>
          <p class="lead" v-reveal>{{ firm.story[0] }}</p>
          <NuxtLink to="/about" class="link-arrow" v-reveal>Our story and values <Icon name="arrow" /></NuxtLink>
        </div>
      </div>
    </section>

    <!-- numbers -->
    <section v-if="site.stats.length" class="section--tight dark stats">
      <div class="grid-bg" aria-hidden="true" />
      <div class="wrap stats__grid">
        <StatCounter v-for="(s, i) in site.stats" :key="s.label" v-reveal="i * 80" :value="s.value" :suffix="s.suffix" :label="s.label" />
      </div>
    </section>

    <!-- practice areas -->
    <section class="section practice">
      <LawArt name="scales" class="la-r la-t" />
      <div class="wrap">
        <div class="head">
          <div>
            <p class="eyebrow" v-reveal>Practice areas</p>
            <h2 class="lines" v-reveal><span class="ln"><span>Nine practice areas.</span></span><span class="ln"><span><em>One standard.</em></span></span></h2>
          </div>
          <p class="lead" v-reveal="100">From boardroom transactions to the courtroom, our lawyers bring deep sector knowledge and a business mind to every brief.</p>
        </div>
        <PracticeIndex />
        <div class="also" v-reveal>
          <span class="mono">We also advise on</span>
          <span v-for="a in alsoAdvise" :key="a" class="chip"><i />{{ a }}</span>
        </div>
      </div>
    </section>

    <!-- why us -->
    <section class="section paper why">
      <LawArt name="column" class="la-l la-m" />
      <div class="wrap">
        <div class="why__grid">
          <div class="why__intro">
            <p class="eyebrow" v-reveal>Why Strichland</p>
            <h2 class="lines" v-reveal><span class="ln"><span>Counsel that</span></span><span class="ln"><span>moves at the</span></span><span class="ln"><span><em>speed of business.</em></span></span></h2>
            <div class="why__promise" v-reveal>
              <p class="mono">The Strichland guarantee</p>
              <p>As far as it depends on us, you get a quick turnaround, usually <strong>within 24 hours</strong>, to deliver your work or update you on it. And our fee plan is open and structured: no hidden charges, no surprises.</p>
            </div>
          </div>
          <ol class="why__list">
            <li v-for="(w, i) in whyUs" :key="w.title" v-reveal="i * 90">
              <span class="mono">{{ pad(i + 1) }}</span>
              <h3>{{ w.title }}</h3>
              <p>{{ w.text }}</p>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- office -->
    <section class="section office">
      <div class="wrap head">
        <div>
          <p class="eyebrow" v-reveal>Inside the firm</p>
          <h2 class="lines" v-reveal><span class="ln"><span>A modern home for</span></span><span class="ln"><span><em>serious work.</em></span></span></h2>
        </div>
        <p class="lead" v-reveal="100">Meet us at our Ikeja GRA office, with a library, private meeting rooms and a boardroom built for focused, confidential conversations.</p>
      </div>
      <OfficeStrip />
    </section>

    <!-- team -->
    <section v-if="lead" class="section dark team">
      <LawArt name="quill" class="la-r la-m" />
      <div class="grid-bg" aria-hidden="true" />
      <div class="wrap">
        <div class="team__lead">
          <div class="team__photo media" v-reveal:clip>
            <img :src="asset(lead.photo)" :alt="lead.name" loading="lazy" width="720" height="826" />
          </div>
          <div class="team__copy">
            <p class="eyebrow" v-reveal>Leadership</p>
            <h2 class="lines" v-reveal><span class="ln"><span>{{ lead.name }}</span></span></h2>
            <p class="mono team__role" v-reveal>{{ lead.role }}</p>
            <p class="team__quote serif" v-reveal>Founded on one principle: exceptional legal representation should be accessible and results-oriented.</p>
            <p class="lead" v-reveal>{{ lead.bio.split('\n\n')[0] }} {{ lead.bio.split('\n\n')[1] }}</p>
            <button class="btn btn--ghost on-dark" v-reveal @click="member = lead">Read full profile <Icon name="arrow" /></button>
          </div>
        </div>
        <div class="team__row">
          <TeamCard v-for="(m, i) in featured" :key="m.id" v-reveal="i * 80" :m="m" @open="member = $event" />
        </div>
        <div class="team__more" v-reveal>
          <NuxtLink to="/team" class="btn btn--grad">Meet the whole team <Icon name="arrow" /></NuxtLink>
        </div>
      </div>
    </section>

    <!-- process -->
    <section class="section process">
      <LawArt name="gavel" class="la-r la-b" />
      <div class="wrap">
        <div class="head">
          <div>
            <p class="eyebrow" v-reveal>How we work</p>
            <h2 class="lines" v-reveal><span class="ln"><span>Three steps to</span></span><span class="ln"><span><em>clarity.</em></span></span></h2>
          </div>
          <figure class="media process__img" v-reveal:clip><img :src="boardroom" alt="Strichland boardroom" loading="lazy" width="1024" height="847" /></figure>
        </div>
        <ol class="steps">
          <li v-for="(s, i) in process" :key="s.title" v-reveal="i * 120">
            <span class="steps__n">{{ pad(i + 1) }}</span>
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
          </li>
        </ol>
      </div>
    </section>

    <!-- resources -->
    <section v-if="latest.length" class="section paper latest">
      <LawArt name="books" class="la-l la-t" />
      <div class="wrap">
        <div class="head">
          <div>
            <p class="eyebrow" v-reveal>Resources</p>
            <h2 class="lines" v-reveal><span class="ln"><span>Insight from</span></span><span class="ln"><span><em>our lawyers.</em></span></span></h2>
          </div>
          <NuxtLink to="/resources" class="btn btn--ghost" v-reveal>All articles <Icon name="arrow" /></NuxtLink>
        </div>
        <div class="latest__grid">
          <ArticleCard v-for="(a, i) in latest" :key="a.slug" v-reveal="i * 100" :a="a" />
        </div>
      </div>
    </section>

    <TeamDrawer v-model="member" />
  </div>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 40px; margin-bottom: clamp(44px, 5vw, 80px); flex-wrap: wrap; }
.head .lead { max-width: 40ch; margin: 0; }

.intro__grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: clamp(40px, 7vw, 120px); align-items: start; }
.intro__side { display: flex; flex-direction: column; gap: 28px; align-items: flex-start; padding-top: 40px; }
.intro__img { aspect-ratio: 4 / 3; width: 100%; }
.intro__side .lead { margin: 0; }

.stats { position: relative; overflow: hidden; }
.stats__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px; position: relative; }
.stats__grid > * { padding-left: 24px; border-left: 1px solid var(--line-d); }

.also { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 36px; }
.also .mono { color: var(--muted); margin-right: 8px; }
.also .chip { font-family: var(--f-sans); text-transform: none; letter-spacing: 0; font-size: 14px; }

.why__grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 7vw, 120px); }
.why__intro h2 { margin-bottom: 44px; }
.why__promise { padding: 28px; border-radius: var(--radius); background: var(--night); color: #e6efea; max-width: 480px; position: relative; overflow: hidden; }
.why__promise::before { content: ''; position: absolute; inset: 0 0 auto; height: 3px; background: var(--grad); }
.why__promise .mono { color: var(--lime); margin-bottom: 10px; }
.why__promise p:last-child { margin: 0; color: var(--muted-d); }
.why__promise strong { color: #fff; font-weight: 500; }
.why__list { list-style: none; margin: 0; padding: 0; }
.why__list li { padding: 30px 0; border-top: 1px solid var(--line); display: grid; grid-template-columns: 60px 1fr; column-gap: 10px; }
.why__list li:last-child { border-bottom: 1px solid var(--line); }
.why__list .mono { color: var(--green); padding-top: 6px; grid-row: span 2; }
.why__list h3 { margin-bottom: 8px; }
.why__list p { margin: 0; color: var(--ink-2); }

.office { padding-bottom: clamp(60px, 8vw, 120px); overflow: hidden; }

.team { position: relative; overflow: hidden; }
.team__lead { display: grid; grid-template-columns: 0.85fr 1fr; gap: clamp(40px, 6vw, 100px); align-items: center; margin-bottom: clamp(70px, 8vw, 120px); position: relative; }
.team__photo { aspect-ratio: 5 / 6; }
.team__photo img { object-position: 50% 15%; }
.team__role { color: var(--lime); margin: 16px 0 30px; }
.team__quote { font-size: clamp(24px, 2.4vw, 34px); line-height: 1.25; color: #fff; margin-bottom: 24px; }
.team__copy .lead { margin-bottom: 34px; }
.team__row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; position: relative; }
.team__more { margin-top: 56px; display: flex; justify-content: center; }

.process__img { width: min(420px, 100%); aspect-ratio: 16 / 10; }
.steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; counter-reset: s; }
.steps li { position: relative; padding: 34px 30px 36px; border-radius: var(--radius); background: var(--white); border: 1px solid var(--line); transition: transform 0.6s var(--ease), box-shadow 0.6s var(--ease); }
.steps li:hover { transform: translateY(-6px); box-shadow: 0 30px 60px -30px rgba(11, 20, 17, 0.3); }
.steps__n { display: block; font-family: var(--f-serif); font-style: italic; font-size: 72px; line-height: 1; margin-bottom: 30px; background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.steps h3 { margin-bottom: 12px; }
.steps p { margin: 0; color: var(--ink-2); }

.latest__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 3vw, 44px); }

@media (max-width: 1000px) {
  .intro__grid, .why__grid, .team__lead { grid-template-columns: 1fr; }
  .stats__grid { grid-template-columns: 1fr 1fr; }
  .team__row { grid-template-columns: 1fr 1fr; }
  .steps, .latest__grid { grid-template-columns: 1fr; }
  .team__photo { max-width: 460px; }
}
</style>
