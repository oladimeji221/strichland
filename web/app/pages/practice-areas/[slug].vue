<script setup>
import { practiceAreas, practiceBySlug } from '~/content/firm'
import { practiceImages } from '~/content/images'

const route = useRoute()
const area = practiceBySlug(route.params.slug)
if (!area) throw createError({ statusCode: 404, statusMessage: 'Practice area not found', fatal: true })

const index = practiceAreas.indexOf(area)
const next = practiceAreas[(index + 1) % practiceAreas.length]
const others = practiceAreas.filter((a) => a !== area)
const site = useSite()
// lawyers whose focus areas overlap with this practice area's keywords
const keywords = area.title.toLowerCase().replace(/law|advisory|&|,/g, ' ').split(/\s+/).filter((w) => w.length > 3)
const lawyers = computed(() =>
  site.value.team.filter((m) => m.group !== 'Operations' && (m.focus || []).some((f) => keywords.some((k) => f.toLowerCase().includes(k)))).slice(0, 4),
)
const member = ref(null)
const { contact, whatsapp } = useContact()

usePage({
  title: `${area.title} Lawyers in Lagos | Strichland Law Practice`,
  description: `${area.intro}`.slice(0, 155).replace(/\s\S*$/, '') + '…',
  path: `/practice-areas/${area.slug}`,
  image: undefined,
  crumbs: [{ name: 'Practice areas', path: '/practice-areas' }, { name: area.title, path: `/practice-areas/${area.slug}` }],
  schema: [{
    '@type': 'Service',
    name: area.title,
    serviceType: area.title,
    description: area.intro,
    provider: { '@id': 'https://strichlandlp.com/#firm' },
    areaServed: { '@type': 'City', name: 'Lagos' },
    hasOfferCatalog: { '@type': 'OfferCatalog', name: area.title, itemListElement: area.groups.flatMap((g) => g.items).map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })) },
  }],
})
</script>

<template>
  <div>
    <PageHero :eyebrow="area.tagline" :crumbs="[{ name: 'Practice areas', path: '/practice-areas' }, { name: area.title }]">
      <span class="ln"><span>{{ area.title }}</span></span>
      <template #after>
        <div class="pa__hero-cta" v-reveal="200">
          <NuxtLink to="/contact" class="btn btn--grad">Discuss your matter <Icon name="arrow" /></NuxtLink>
          <a v-if="contact.whatsapp" :href="whatsapp(`Hello Strichland, I need advice on ${area.title.toLowerCase()}.`)" target="_blank" rel="noopener" class="btn btn--ghost on-dark"><Icon name="whatsapp" /> WhatsApp</a>
        </div>
      </template>
    </PageHero>

    <section class="section pa">
      <LawArt name="portico" class="la-r la-b" />
      <div class="wrap pa__grid">
        <div class="pa__main">
          <figure class="media pa__img" v-reveal:clip><img :src="practiceImages[area.slug]" :alt="area.title" width="800" height="533" /></figure>
          <p class="pa__intro" v-reveal>{{ area.intro }}</p>
          <div v-for="g in area.groups" :key="g.title" class="pa__group">
            <h2 class="pa__gt" v-reveal>{{ g.title }}</h2>
            <ul class="pa__list">
              <li v-for="(it, i) in g.items" :key="it" v-reveal="i * 40"><Icon name="check" />{{ it }}</li>
            </ul>
          </div>
          <div class="pa__edge" v-reveal>
            <p class="mono">§ {{ area.edge.label }}</p>
            <p>{{ area.edge.text }}</p>
          </div>
        </div>

        <aside class="pa__side">
          <div class="pa__box dark">
            <p class="mono">Speak to a lawyer</p>
            <p class="pa__box-t">Tell us about your {{ area.short.toLowerCase() }} matter.</p>
            <p class="muted">Usually a response or status update within 24 hours.</p>
            <NuxtLink to="/contact" class="btn btn--grad">Request a consultation <Icon name="arrow" /></NuxtLink>
            <a v-if="contact.phoneLink" :href="`tel:${contact.phoneLink}`" class="pa__tel"><Icon name="phone" /> {{ contact.phone }}</a>
          </div>
          <nav class="pa__nav" aria-label="Other practice areas">
            <p class="mono">Other practice areas</p>
            <NuxtLink v-for="o in others" :key="o.slug" :to="`/practice-areas/${o.slug}`">{{ o.title }} <Icon name="arrow" /></NuxtLink>
          </nav>
        </aside>
      </div>
    </section>

    <section v-if="lawyers.length" class="section paper">
      <div class="wrap">
        <p class="eyebrow" v-reveal>Your team</p>
        <h2 class="lines pa__th" v-reveal><span class="ln"><span>Lawyers who work in</span></span><span class="ln"><span><em>{{ area.short.toLowerCase() }}.</em></span></span></h2>
        <div class="pa__team">
          <TeamCard v-for="(m, i) in lawyers" :key="m.id" v-reveal="i * 80" :m="m" @open="member = $event" />
        </div>
      </div>
    </section>

    <NuxtLink :to="`/practice-areas/${next.slug}`" class="next dark">
      <div class="wrap next__in">
        <span class="mono">Next practice area</span>
        <span class="next__t">{{ next.title }} <Icon name="arrow" /></span>
      </div>
    </NuxtLink>
    <TeamDrawer v-model="member" />
  </div>
</template>

<style scoped>
.pa__hero-cta { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 40px; }
.pa__grid { display: grid; grid-template-columns: 1fr 380px; gap: clamp(40px, 6vw, 100px); align-items: start; }
.pa__img { aspect-ratio: 16 / 9; margin-bottom: 44px; }
.pa__intro { font-size: clamp(21px, 1.9vw, 28px); line-height: 1.4; letter-spacing: -0.02em; margin-bottom: 50px; }
.pa__group { margin-bottom: 44px; }
.pa__gt { font-size: 14px; font-family: var(--f-mono); text-transform: uppercase; letter-spacing: 0.12em; color: var(--green); font-weight: 500; margin-bottom: 20px; }
.pa__list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 0 30px; }
.pa__list li { display: flex; gap: 14px; align-items: flex-start; padding: 16px 0; border-bottom: 1px solid var(--line); font-size: 17px; }
.pa__list svg { width: 20px; height: 20px; color: var(--green); flex-shrink: 0; margin-top: 3px; }
.pa__edge { padding: 30px; border-radius: var(--radius); background: var(--grad-soft); }
.pa__edge .mono { color: var(--green); margin-bottom: 10px; }
.pa__edge p:last-child { margin: 0; font-size: 19px; line-height: 1.5; }

.pa__side { position: sticky; top: 110px; display: grid; gap: 24px; }
.pa__box { padding: 30px; border-radius: var(--radius); position: relative; overflow: hidden; }
.pa__box::before { content: ''; position: absolute; inset: 0 0 auto; height: 3px; background: var(--grad); }
.pa__box .mono { color: var(--lime); }
.pa__box-t { font-size: 24px; letter-spacing: -0.03em; line-height: 1.2; font-weight: 500; margin: 0 0 10px; }
.pa__box .muted { font-size: 15px; margin-bottom: 24px; }
.pa__box .btn { width: 100%; justify-content: center; }
.pa__tel { display: flex; justify-content: center; align-items: center; gap: 10px; margin-top: 16px; color: rgba(255, 255, 255, 0.8); font-size: 15px; }
.pa__tel svg { width: 16px; height: 16px; color: var(--lime); }
.pa__nav { display: flex; flex-direction: column; }
.pa__nav .mono { color: var(--muted); margin-bottom: 10px; }
.pa__nav a { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 15.5px; transition: color 0.3s, padding 0.4s var(--ease); }
.pa__nav a svg { width: 14px; height: 14px; opacity: 0; transition: opacity 0.3s; }
.pa__nav a:hover { color: var(--green); padding-left: 6px; }
.pa__nav a:hover svg { opacity: 1; }

.pa__th { margin-bottom: 50px; }
.pa__team { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }

.next { display: block; padding: clamp(60px, 8vw, 110px) 0; position: relative; overflow: hidden; }
.next::before { content: ''; position: absolute; inset: 0; background: var(--grad); transform: translateY(101%); transition: transform 0.8s var(--ease-in-out); }
.next:hover::before { transform: none; }
.next__in { position: relative; display: flex; flex-direction: column; gap: 14px; }
.next .mono { color: var(--lime); transition: color 0.5s; }
.next__t { display: flex; align-items: center; gap: 0.3em; font-size: clamp(36px, 6vw, 96px); letter-spacing: -0.03em; line-height: 1; font-weight: 500; transition: color 0.5s; }
.next__t svg { width: 0.6em; height: 0.6em; transition: transform 0.6s var(--ease); }
.next:hover .next__t, .next:hover .mono { color: var(--night); }
.next:hover .next__t svg { transform: translateX(12px); }

@media (max-width: 1000px) {
  .pa__grid { grid-template-columns: 1fr; }
  .pa__side { position: static; }
  .pa__team { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 640px) { .pa__list { grid-template-columns: 1fr; } }
</style>
