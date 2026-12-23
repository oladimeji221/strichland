<script setup>
import { practiceAreas } from '~/content/firm'
const { contact, whatsapp, mapsLink } = useContact()
const year = new Date().getFullYear()
const socials = computed(() => [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'x', label: 'X (Twitter)' },
  { key: 'facebook', label: 'Facebook' },
].filter((s) => contact.value.socials?.[s.key]))
</script>

<template>
  <footer class="ft dark">
    <div class="grid-bg" aria-hidden="true" />
    <div class="wrap">
      <div class="ft__top">
        <div class="ft__cta" v-reveal>
          <p class="eyebrow">Let's talk</p>
          <p class="ft__big">Have a matter on your mind? <em class="serif grad-text">Let's put it in balance.</em></p>
          <div class="ft__btns">
            <NuxtLink to="/contact" class="btn btn--grad">Book a consultation <Icon name="arrow" /></NuxtLink>
            <a v-if="contact.whatsapp" :href="whatsapp()" target="_blank" rel="noopener" class="btn btn--ghost on-dark"><Icon name="whatsapp" /> WhatsApp</a>
          </div>
        </div>
        <div class="ft__nl" v-reveal="120">
          <p class="mono ft__label">Newsletter</p>
          <p class="ft__nltext">Legal updates, regulatory roundups and firm news — a few times a year.</p>
          <NewsletterForm />
        </div>
      </div>

      <div class="ft__cols">
        <div class="ft__col ft__brand">
          <NuxtLink to="/" aria-label="Strichland Law Practice — home" class="ft__logo"><Logo light /></NuxtLink>
          <p class="muted">World-class legal practice from Ikeja GRA, Lagos — for businesses, individuals, start-ups and NGOs.</p>
          <div class="ft__social">
            <a v-for="s in socials" :key="s.key" :href="contact.socials[s.key]" target="_blank" rel="noopener" :aria-label="s.label"><Icon :name="s.key" /></a>
          </div>
        </div>
        <nav class="ft__col" aria-label="Practice areas">
          <p class="mono ft__label">Practice areas</p>
          <NuxtLink v-for="a in practiceAreas" :key="a.slug" :to="`/practice-areas/${a.slug}`">{{ a.title }}</NuxtLink>
        </nav>
        <nav class="ft__col" aria-label="The firm">
          <p class="mono ft__label">The firm</p>
          <NuxtLink to="/about">About us</NuxtLink>
          <NuxtLink to="/team">Our team</NuxtLink>
          <NuxtLink to="/resources">Resources</NuxtLink>
          <NuxtLink to="/careers">Careers</NuxtLink>
          <NuxtLink to="/contact">Contact</NuxtLink>
        </nav>
        <div class="ft__col ft__contact">
          <p class="mono ft__label">Visit &amp; call</p>
          <a v-for="o in contact.offices" :key="o.address" :href="mapsLink(o.address)" target="_blank" rel="noopener" class="ft__addr">
            <span class="mono">{{ o.label }}</span>{{ o.address }}
          </a>
          <a v-if="contact.phoneLink" :href="`tel:${contact.phoneLink}`">{{ contact.phone }}</a>
          <a v-if="contact.email" :href="`mailto:${contact.email}`">{{ contact.email }}</a>
          <span v-if="contact.hours" class="muted">{{ contact.hours }}</span>
        </div>
      </div>

      <div class="ft__word" aria-hidden="true">Strichland</div>

      <div class="ft__bottom">
        <span>© {{ year }} Strichland Law Practice. All rights reserved.</span>
        <NuxtLink to="/privacy-policy">Privacy policy</NuxtLink>
        <span class="muted">Content on this website is general information, not legal advice.</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ft { position: relative; overflow: hidden; padding: clamp(90px, 10vw, 150px) 0 30px; }
.ft__top { display: grid; grid-template-columns: 1.4fr 1fr; gap: clamp(40px, 6vw, 100px); align-items: end; padding-bottom: clamp(60px, 7vw, 100px); border-bottom: 1px solid var(--line-d); }
.ft__big { font-size: clamp(34px, 4.4vw, 68px); line-height: 1.04; letter-spacing: -0.04em; font-weight: 500; margin: 0 0 40px; max-width: 17ch; }
.ft__big em { font-size: 1.05em; }
.ft__btns { display: flex; flex-wrap: wrap; gap: 14px; }
.ft__label { color: var(--lime); margin: 0 0 18px; }
.ft__nltext { color: var(--muted-d); max-width: 36ch; }

.ft__cols { display: grid; grid-template-columns: 1.3fr 1.2fr 0.8fr 1.2fr; gap: 40px; padding: clamp(50px, 6vw, 80px) 0; }
.ft__col { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; font-size: 15px; }
.ft__col a { color: rgba(230, 239, 234, 0.8); transition: color 0.3s; }
.ft__col a:hover { color: var(--lime); }
.ft__logo { font-size: 46px; margin-bottom: 14px; display: flex; }
.ft__brand p { max-width: 34ch; font-size: 15px; }
.ft__social { display: flex; gap: 10px; margin-top: 8px; }
.ft__social a { width: 42px; height: 42px; border-radius: 50%; border: 1px solid var(--line-d); display: grid; place-items: center; transition: all 0.4s var(--ease); }
.ft__social a:hover { background: var(--grad); color: var(--night); border-color: transparent; }
.ft__social svg { width: 17px; height: 17px; }
.ft__addr { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; line-height: 1.5; }
.ft__addr .mono { font-size: 10px; color: var(--muted-d); }

.ft__word { font-size: clamp(80px, 19.5vw, 330px); line-height: 0.8; letter-spacing: -0.06em; font-weight: 500; text-align: center; color: transparent; -webkit-text-stroke: 1px rgba(168, 208, 62, 0.22); user-select: none; margin: 10px 0 30px; white-space: nowrap; }
.ft__bottom { display: flex; flex-wrap: wrap; gap: 10px 30px; justify-content: space-between; font-size: 13px; color: var(--muted-d); padding-top: 24px; border-top: 1px solid var(--line-d); }
.ft__bottom a:hover { color: var(--lime); }

@media (max-width: 1000px) {
  .ft__top { grid-template-columns: 1fr; }
  .ft__cols { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .ft__cols { grid-template-columns: 1fr; }
}
</style>
