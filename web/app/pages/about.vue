<script setup>
import { firm, values, process, careers } from '~/content/firm'
import { library, lounge, corridor, outreach, kitchen } from '~/content/images'

usePage({
  title: 'About Strichland Law Practice | Lagos Law Firm',
  description: 'Our story, mission, vision and values. Strichland Law Practice delivers world-class, results-oriented legal representation from Ikeja GRA, Lagos.',
  path: '/about',
  crumbs: [{ name: 'About', path: '/about' }],
})
const pad = (n) => String(n).padStart(2, '0')
const open = ref(0)
</script>

<template>
  <div>
    <PageHero eyebrow="About the firm" :crumbs="[{ name: 'About' }]" lead="Strichland Law Practice is a full-service law firm in Ikeja GRA, Lagos, serving individuals, corporations, start-ups and NGOs.">
      <span class="ln"><span>Excellence, integrity</span></span><span class="ln"><span>and advocacy</span></span><span class="ln"><span><em>that counts.</em></span></span>
    </PageHero>

    <section class="section story">
      <LawArt name="column" class="la-r la-t" />
      <div class="wrap grid-2">
        <div>
          <p class="eyebrow" v-reveal>Our story</p>
          <h2 class="lines" v-reveal><span class="ln"><span>Your legal partner,</span></span><span class="ln"><span><em>every step of the way.</em></span></span></h2>
          <div class="story__text">
            <p v-for="(p, i) in firm.story" :key="i" v-reveal="i * 80">{{ p }}</p>
            <p v-reveal="240">{{ firm.multidisciplinary }}</p>
          </div>
        </div>
        <div class="story__imgs">
          <figure class="media story__a" v-reveal:clip><img :src="library" alt="The Strichland law library" loading="lazy" width="1024" height="846" /></figure>
          <figure class="media story__b" v-reveal:clip="150"><img :src="lounge" alt="Client lounge" loading="lazy" width="1024" height="846" /></figure>
        </div>
      </div>
    </section>

    <section class="section--tight dark mv">
      <div class="grid-bg" aria-hidden="true" />
      <div class="wrap mv__grid">
        <article v-reveal>
          <p class="mono">§ Mission</p>
          <p class="mv__text">{{ firm.mission }}</p>
        </article>
        <article v-reveal="120">
          <p class="mono">§ Vision</p>
          <p class="mv__text mv__text--big"><em class="serif grad-text">{{ firm.vision }}</em></p>
        </article>
      </div>
    </section>

    <section class="section values">
      <LawArt name="scales" class="la-l la-b" />
      <div class="wrap values__grid">
        <div class="values__head">
          <p class="eyebrow" v-reveal>Our values</p>
          <h2 class="lines" v-reveal><span class="ln"><span>What we</span></span><span class="ln"><span><em>stand for.</em></span></span></h2>
          <p class="lead" v-reveal>We are committed to excellent service and outstanding results, with deep consideration for the dynamism of law and our fast-evolving economic environment.</p>
          <figure class="media values__img" v-reveal:clip><img :src="corridor" alt="" loading="lazy" width="1024" height="847" /></figure>
        </div>
        <ol class="values__list">
          <li v-for="(v, i) in values" :key="v.title" v-reveal="i * 40" :class="{ 'is-open': open === i }">
            <button :aria-expanded="open === i" @click="open = open === i ? -1 : i">
              <span class="mono">{{ pad(i + 1) }}</span>
              <span class="values__t">{{ v.title }}</span>
              <span class="values__i"><Icon name="plus" /></span>
            </button>
            <div class="values__body"><div><p>{{ v.text }}</p></div></div>
          </li>
        </ol>
      </div>
    </section>

    <section class="section paper approach">
      <div class="wrap">
        <p class="eyebrow" v-reveal>Our approach</p>
        <h2 class="lines approach__h" v-reveal><span class="ln"><span>Schedule. Meet.</span></span><span class="ln"><span><em>Plan for success.</em></span></span></h2>
        <ol class="approach__steps">
          <li v-for="(s, i) in process" :key="s.title" v-reveal="i * 120">
            <span class="approach__n serif">{{ pad(i + 1) }}</span>
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
          </li>
        </ol>
        <p class="approach__fee" v-reveal><Icon name="scale" /> {{ firm.fees }}</p>
      </div>
    </section>

    <section class="section community">
      <LawArt name="portico" class="la-r la-b" />
      <div class="wrap grid-2">
        <figure class="media community__img" v-reveal:clip><img :src="outreach" alt="Community outreach supported by the firm" loading="lazy" width="1024" height="683" /></figure>
        <div>
          <p class="eyebrow" v-reveal>Community</p>
          <h2 class="lines" v-reveal><span class="ln"><span>Giving is part</span></span><span class="ln"><span><em>of who we are.</em></span></span></h2>
          <p class="lead" v-reveal>We are proud to serve our community and contribute to its growth. The firm supports charities working to make our community safer for mothers and their babies:</p>
          <ul class="community__list" v-reveal>
            <li v-for="c in careers.charities" :key="c"><i />{{ c }}</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="section--tight paper culture">
      <div class="wrap culture__grid">
        <figure class="media" v-reveal:clip><img :src="kitchen" alt="The office kitchen" loading="lazy" width="1024" height="847" /></figure>
        <div v-reveal>
          <p class="eyebrow">Work with us</p>
          <p class="culture__t">A meritocracy where talent meets opportunity.</p>
          <NuxtLink to="/careers" class="link-arrow">Careers at Strichland <Icon name="arrow" /></NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.story .grid-2 { align-items: start; }
.story h2 { margin-bottom: 40px; }
.story__text p { color: var(--ink-2); font-size: 17.5px; }
.story__imgs { position: relative; padding-bottom: 30%; }
.story__a { aspect-ratio: 4 / 5; width: 78%; }
.story__b { position: absolute; right: 0; bottom: 0; width: 52%; aspect-ratio: 1; border: 8px solid var(--ivory); }

.mv { position: relative; overflow: hidden; }
.mv__grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 6vw, 100px); position: relative; }
.mv .mono { color: var(--lime); }
.mv__text { font-size: clamp(19px, 1.6vw, 24px); line-height: 1.5; color: rgba(230, 239, 234, 0.85); }
.mv__text--big { font-size: clamp(30px, 3.2vw, 48px); line-height: 1.15; }

.values__grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: clamp(40px, 7vw, 120px); align-items: start; }
.values__head { position: sticky; top: 120px; }
.values__head h2 { margin-bottom: 28px; }
.values__img { margin-top: 36px; aspect-ratio: 16 / 11; }
.values__list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
.values__list li { border-bottom: 1px solid var(--line); }
.values__list button { width: 100%; display: grid; grid-template-columns: 54px 1fr 44px; align-items: center; padding: 26px 0; text-align: left; }
.values__list .mono { color: var(--green); }
.values__t { font-size: clamp(22px, 2.2vw, 32px); letter-spacing: -0.03em; font-weight: 500; transition: color 0.3s; }
.values__list button:hover .values__t { color: var(--green); }
.values__i { width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--line); display: grid; place-items: center; transition: all 0.4s var(--ease); }
.values__i svg { width: 16px; height: 16px; }
.is-open .values__i { transform: rotate(45deg); background: var(--night); color: var(--lime); border-color: transparent; }
.values__body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.5s var(--ease); }
.values__body > div { overflow: hidden; }
.is-open .values__body { grid-template-rows: 1fr; }
.values__body p { margin: 0 0 28px 54px; color: var(--ink-2); max-width: 52ch; }

.approach__h { margin-bottom: clamp(44px, 5vw, 70px); }
.approach__steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid var(--line); }
.approach__steps li { padding: 34px 30px 10px 0; border-right: 1px solid var(--line); }
.approach__steps li + li { padding-left: 30px; }
.approach__steps li:last-child { border-right: 0; }
.approach__n { display: block; font-size: 64px; line-height: 1; margin-bottom: 24px; background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.approach__steps h3 { margin-bottom: 10px; }
.approach__steps p { color: var(--ink-2); }
.approach__fee { display: flex; align-items: center; gap: 14px; margin: 50px 0 0; padding: 22px 26px; border-radius: var(--radius); background: var(--grad-soft); font-size: 17px; }
.approach__fee svg { width: 26px; height: 26px; color: var(--green); flex-shrink: 0; }

.community__img { aspect-ratio: 4 / 3; }
.community h2 { margin-bottom: 26px; }
.community__list { list-style: none; padding: 0; margin: 26px 0 0; display: grid; gap: 12px; }
.community__list li { display: flex; align-items: center; gap: 14px; font-size: 20px; letter-spacing: -0.02em; font-weight: 500; }
.community__list i { width: 10px; height: 10px; border-radius: 50%; background: var(--grad); }

.culture__grid { display: grid; grid-template-columns: 0.8fr 1fr; gap: clamp(30px, 5vw, 80px); align-items: center; }
.culture__grid .media { aspect-ratio: 16 / 10; }
.culture__t { font-size: clamp(26px, 2.8vw, 42px); letter-spacing: -0.035em; line-height: 1.1; font-weight: 500; margin-bottom: 24px; max-width: 18ch; }

@media (max-width: 900px) {
  .mv__grid, .values__grid, .culture__grid { grid-template-columns: 1fr; }
  .values__head { position: static; }
  .approach__steps { grid-template-columns: 1fr; }
  .approach__steps li, .approach__steps li + li { padding: 28px 0; border-right: 0; border-bottom: 1px solid var(--line); }
}
</style>
