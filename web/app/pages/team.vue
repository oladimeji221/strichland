<script setup>
import { libraryDesks } from '~/content/images'

usePage({
  title: 'Our Lawyers & Team | Strichland Law Practice, Lagos',
  description: 'Meet the partners, lawyers and staff of Strichland Law Practice in Ikeja GRA, Lagos, led by Managing Partner Adepeju Jaiyeoba.',
  path: '/team',
  crumbs: [{ name: 'Our team', path: '/team' }],
})

const site = useSite()
const groups = computed(() => [
  { key: 'Partners', title: 'Leadership', items: site.value.team.filter((m) => m.group === 'Partners') },
  { key: 'Lawyers', title: 'Lawyers', items: site.value.team.filter((m) => m.group === 'Lawyers') },
  { key: 'Operations', title: 'Operations', items: site.value.team.filter((m) => m.group === 'Operations') },
].filter((g) => g.items.length))
const member = ref(null)
</script>

<template>
  <div>
    <PageHero eyebrow="Our team" :crumbs="[{ name: 'Our team' }]" lead="Diverse backgrounds, qualifications and experience. One team, working together to achieve success for our clients.">
      <span class="ln"><span>The people behind</span></span><span class="ln"><span><em>the results.</em></span></span>
    </PageHero>

    <section v-for="(g, gi) in groups" :key="g.key" class="section team-g" :class="{ paper: gi % 2 === 1 }">
      <div class="wrap">
        <div class="team-g__head">
          <p class="eyebrow" v-reveal>{{ g.title }}</p>
          <span class="mono team-g__count">{{ String(g.items.length).padStart(2, '0') }} {{ g.items.length === 1 ? 'person' : 'people' }}</span>
        </div>
        <div class="team-g__grid" :class="{ 'team-g__grid--lead': g.key === 'Partners' }">
          <TeamCard v-for="(m, i) in g.items" :key="m.id" v-reveal="(i % 4) * 70" :m="m" :lead="g.key === 'Partners'" @open="member = $event" />
          <div v-if="g.key === 'Partners'" class="team-g__about" v-reveal="120">
            <p class="team-g__lead">{{ g.items[0].bio.split('\n\n')[0] }}</p>
            <p class="muted">{{ g.items[0].bio.split('\n\n').slice(-1)[0] }}</p>
            <button class="btn" @click="member = g.items[0]">Read full profile <Icon name="arrow" /></button>
          </div>
        </div>
      </div>
    </section>

    <section class="section--tight dark join">
      <LawArt name="books" class="la-r la-m" />
      <div class="grid-bg" aria-hidden="true" />
      <div class="wrap join__in">
        <figure class="media join__img" v-reveal:clip><img :src="libraryDesks" alt="" loading="lazy" width="1024" height="846" /></figure>
        <div v-reveal>
          <p class="eyebrow">Join us</p>
          <p class="join__t">No work is reserved for “new wigs”. Show excellence and you'll do the work of a Senior Associate.</p>
          <NuxtLink to="/careers" class="btn btn--grad">Careers at Strichland <Icon name="arrow" /></NuxtLink>
        </div>
      </div>
    </section>

    <TeamDrawer v-model="member" />
  </div>
</template>

<style scoped>
.team-g__head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid var(--line); margin-bottom: 40px; }
.team-g__head .eyebrow { margin-bottom: 18px; }
.team-g__count { color: var(--muted); }
.team-g__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px 24px; }
.team-g__grid--lead { grid-template-columns: 1fr 1.4fr; gap: clamp(30px, 6vw, 100px); align-items: center; }
.team-g__grid--lead :deep(.tc) { max-width: 460px; }
.team-g__lead { font-size: clamp(22px, 2vw, 30px); line-height: 1.35; letter-spacing: -0.025em; }
.team-g__about .muted { margin-bottom: 30px; }
.join { position: relative; overflow: hidden; }
.join__in { display: grid; grid-template-columns: 0.8fr 1fr; gap: clamp(30px, 6vw, 100px); align-items: center; position: relative; }
.join__img { aspect-ratio: 16 / 11; }
.join__t { font-size: clamp(26px, 2.8vw, 42px); line-height: 1.15; letter-spacing: -0.035em; font-weight: 500; margin-bottom: 30px; }
@media (max-width: 1000px) {
  .team-g__grid { grid-template-columns: repeat(2, 1fr); }
  .team-g__grid--lead, .join__in { grid-template-columns: 1fr; }
}
</style>
