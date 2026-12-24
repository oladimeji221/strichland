<script setup>
import { practiceAreas, alsoAdvise } from '~/content/firm'
import { practiceImages } from '~/content/images'

usePage({
  title: 'Practice Areas | Strichland Law Practice, Lagos',
  description: 'Corporate commercial, real estate, energy, oil and gas, start-up and non-profit advisory, election petitions, employment, criminal, insolvency and healthcare law in Lagos.',
  path: '/practice-areas',
  crumbs: [{ name: 'Practice areas', path: '/practice-areas' }],
})
const pad = (n) => String(n).padStart(2, '0')
</script>

<template>
  <div>
    <PageHero eyebrow="Practice areas" :crumbs="[{ name: 'Practice areas' }]" lead="Specialised expertise across nine practice areas, with lawyers who understand both the law and the business behind it.">
      <span class="ln"><span>Expertise where</span></span><span class="ln"><span><em>it matters most.</em></span></span>
    </PageHero>

    <section class="section">
      <LawArt name="scales" class="la-r la-t" />
      <div class="wrap">
        <div class="cards">
          <NuxtLink v-for="(a, i) in practiceAreas" :key="a.slug" v-reveal="(i % 3) * 90" :to="`/practice-areas/${a.slug}`" class="card">
            <div class="card__media"><img :src="practiceImages[a.slug]" :alt="a.title" loading="lazy" /></div>
            <div class="card__body">
              <span class="mono">{{ pad(i + 1) }} · {{ a.tagline }}</span>
              <h2 class="card__t">{{ a.title }}</h2>
              <p>{{ a.intro }}</p>
              <span class="card__go"><Icon name="arrow-up-right" /></span>
            </div>
          </NuxtLink>
        </div>
        <div class="also" v-reveal>
          <span class="mono">We also advise on</span>
          <span v-for="a in alsoAdvise" :key="a" class="chip"><i />{{ a }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.card { display: flex; flex-direction: column; border-radius: var(--radius); background: var(--white); border: 1px solid var(--line); overflow: hidden; transition: transform 0.6s var(--ease), box-shadow 0.6s var(--ease); }
.card:hover { transform: translateY(-6px); box-shadow: 0 34px 70px -34px rgba(11, 20, 17, 0.35); }
.card__media { aspect-ratio: 16 / 10; overflow: hidden; }
.card__media img { width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s var(--ease); }
.card:hover .card__media img { transform: scale(1.06); }
.card__body { position: relative; padding: 26px 26px 30px; flex: 1; }
.card__body .mono { color: var(--green); font-size: 10.5px; }
.card__t { font-size: clamp(22px, 1.9vw, 28px); margin: 12px 0 12px; letter-spacing: -0.03em; }
.card__body p { color: var(--ink-2); font-size: 15.5px; margin: 0; padding-right: 30px; }
.card__go { position: absolute; right: 22px; top: -24px; width: 48px; height: 48px; border-radius: 50%; background: var(--night); color: var(--lime); display: grid; place-items: center; transition: transform 0.5s var(--ease); }
.card:hover .card__go { transform: rotate(45deg); }
.card__go svg { width: 18px; height: 18px; }
.also { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 50px; }
.also .mono { color: var(--muted); margin-right: 8px; }
.also .chip { font-family: var(--f-sans); text-transform: none; letter-spacing: 0; font-size: 14px; }
@media (max-width: 1000px) { .cards { grid-template-columns: 1fr 1fr; } }
@media (max-width: 640px) { .cards { grid-template-columns: 1fr; } }
</style>
