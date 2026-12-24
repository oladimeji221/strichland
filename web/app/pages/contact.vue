<script setup>
import { reception } from '~/content/images'
usePage({
  title: 'Contact & Book a Consultation | Strichland Law Practice',
  description: 'Book a consultation with Strichland Law Practice, Ikeja GRA, Lagos. Call or WhatsApp +234 901 729 1907, email hello@strichlandlp.com, or send us your matter online.',
  path: '/contact',
  crumbs: [{ name: 'Contact', path: '/contact' }],
})
const { contact, whatsapp, mapsLink } = useContact()
const route = useRoute()
const head = computed(() => contact.value.offices?.[0])
const mapSrc = computed(() => head.value ? `https://maps.google.com/maps?q=${encodeURIComponent(head.value.address)}&z=16&output=embed` : '')
</script>

<template>
  <div>
    <PageHero eyebrow="Contact" :crumbs="[{ name: 'Contact' }]" lead="Tell us about your matter. We respond quickly, usually within one working day, and every enquiry is treated in confidence.">
      <span class="ln"><span>Let's talk about</span></span><span class="ln"><span><em>your matter.</em></span></span>
    </PageHero>

    <section class="section ct">
      <LawArt name="column" class="la-l la-b" />
      <div class="wrap ct__grid">
        <div class="ct__form" v-reveal>
          <p class="eyebrow">Request a consultation</p>
          <EnquiryForm :preset="String(route.query.matter || '')" />
        </div>
        <aside class="ct__side">
          <a v-if="contact.whatsapp" :href="whatsapp()" target="_blank" rel="noopener" class="ct__card ct__card--wa" v-reveal>
            <Icon name="whatsapp" />
            <span><strong>Chat on WhatsApp</strong><small>Fastest way to reach us</small></span>
            <Icon name="arrow-up-right" class="ct__go" />
          </a>
          <a v-if="contact.phoneLink" :href="`tel:${contact.phoneLink}`" class="ct__card" v-reveal="60">
            <Icon name="phone" />
            <span><strong>{{ contact.phone }}</strong><small>Call the office</small></span>
            <Icon name="arrow-up-right" class="ct__go" />
          </a>
          <a v-if="contact.phone2Link" :href="`tel:${contact.phone2Link}`" class="ct__card" v-reveal="90">
            <Icon name="phone" />
            <span><strong>{{ contact.phone2 }}</strong><small>Alternative line</small></span>
            <Icon name="arrow-up-right" class="ct__go" />
          </a>
          <a v-if="contact.email" :href="`mailto:${contact.email}`" class="ct__card" v-reveal="120">
            <Icon name="mail" />
            <span><strong>{{ contact.email }}</strong><small>Email us</small></span>
            <Icon name="arrow-up-right" class="ct__go" />
          </a>
          <div v-if="contact.hours" class="ct__card ct__card--plain" v-reveal="150">
            <Icon name="clock" />
            <span><strong>{{ contact.hours }}</strong><small>Office hours</small></span>
          </div>
        </aside>
      </div>
    </section>

    <section class="section--tight dark offices">
      <div class="grid-bg" aria-hidden="true" />
      <div class="wrap offices__grid">
        <div class="offices__list">
          <p class="eyebrow" v-reveal>Visit us</p>
          <div v-for="(o, i) in contact.offices" :key="o.address" class="office" v-reveal="i * 100">
            <p class="mono">{{ o.label }}</p>
            <p class="office__addr">{{ o.address }}</p>
            <a :href="mapsLink(o.address)" target="_blank" rel="noopener" class="link-arrow">Get directions <Icon name="arrow" /></a>
          </div>
          <figure class="media offices__img" v-reveal:clip><img :src="reception" alt="Reception at the Ikeja GRA office" loading="lazy" width="1024" height="846" /></figure>
        </div>
        <div class="offices__map" v-reveal>
          <iframe v-if="mapSrc" :src="mapSrc" :title="`Map: ${head.address}`" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ct__grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: clamp(40px, 6vw, 100px); align-items: start; }
.ct__form { padding: clamp(26px, 3.4vw, 48px); border-radius: 24px; background: var(--white); border: 1px solid var(--line); }
.ct__side { display: grid; gap: 14px; position: sticky; top: 110px; }
.ct__card { display: flex; align-items: center; gap: 18px; padding: 22px 24px; border-radius: var(--radius); border: 1px solid var(--line); background: var(--white); transition: all 0.4s var(--ease); }
.ct__card > svg:first-child { width: 24px; height: 24px; color: var(--green); flex-shrink: 0; }
.ct__card span { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.ct__card strong { font-weight: 500; font-size: 17px; overflow-wrap: anywhere; }
.ct__card small { color: var(--muted); font-size: 13.5px; }
.ct__go { width: 18px; height: 18px; opacity: 0.4; transition: all 0.4s var(--ease); }
a.ct__card:hover { transform: translateX(6px); border-color: var(--green); }
a.ct__card:hover .ct__go { opacity: 1; transform: rotate(45deg); }
.ct__card--wa { background: var(--night); color: #fff; border-color: transparent; }
.ct__card--wa > svg:first-child { color: #25d366; }
.ct__card--wa small { color: var(--muted-d); }

.offices { position: relative; overflow: hidden; }
.offices__grid { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: clamp(30px, 5vw, 80px); position: relative; }
.office { padding: 24px 0; border-top: 1px solid var(--line-d); }
.office .mono { color: var(--lime); margin-bottom: 8px; }
.office__addr { font-size: clamp(20px, 1.8vw, 26px); letter-spacing: -0.025em; line-height: 1.3; margin-bottom: 16px; }
.offices__img { aspect-ratio: 16 / 10; margin-top: 20px; }
.offices__map { border-radius: var(--radius); overflow: hidden; min-height: 460px; background: var(--night-3); border: 1px solid var(--line-d); }
.offices__map iframe { width: 100%; height: 100%; min-height: 460px; border: 0; filter: grayscale(0.4) contrast(1.05); }
@media (max-width: 1000px) {
  .ct__grid, .offices__grid { grid-template-columns: 1fr; }
  .ct__side { position: static; }
}
</style>
