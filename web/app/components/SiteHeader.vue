<script setup>
import { practiceAreas } from '~/content/firm'

const nav = [
  { to: '/about', label: 'About' },
  { to: '/practice-areas', label: 'Practice Areas', mega: true },
  { to: '/team', label: 'Our Team' },
  { to: '/resources', label: 'Resources' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
]

const route = useRoute()
const { contact, whatsapp } = useContact()
const open = ref(false)
const scrolled = ref(false)
const hidden = ref(false)
const megaOff = ref(false)
let lastY = 0

const onScroll = () => {
  const y = window.scrollY
  scrolled.value = y > 30
  hidden.value = y > 320 && y > lastY && !open.value
  lastY = y
}
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

watch(open, (v) => document.body.classList.toggle('is-locked', v))
watch(() => route.path, () => {
  open.value = false
  // close the mega menu after choosing an item, even while the pointer is still over it
  megaOff.value = true
  setTimeout(() => (megaOff.value = false), 600)
})
const pad = (n) => String(n).padStart(2, '0')
</script>

<template>
  <header class="hd" :class="{ 'is-scrolled': scrolled, 'is-hidden': hidden, 'is-open': open }">
    <div class="hd__bar wrap">
      <NuxtLink to="/" class="hd__logo" aria-label="Strichland Law Practice — home"><Logo light /></NuxtLink>

      <nav class="hd__nav" aria-label="Main">
        <div v-for="n in nav" :key="n.to" class="hd__item" :class="{ 'has-mega': n.mega, 'mega-off': megaOff }">
          <NuxtLink :to="n.to" class="hd__link" :class="{ 'is-active': route.path.startsWith(n.to) }"><span :data-t="n.label">{{ n.label }}</span></NuxtLink>
          <div v-if="n.mega" class="mega">
            <div class="mega__inner">
              <p class="mega__title mono">§ Practice areas</p>
              <ul class="mega__list">
                <li v-for="(a, i) in practiceAreas" :key="a.slug">
                  <NuxtLink :to="`/practice-areas/${a.slug}`"><span class="mono">{{ pad(i + 1) }}</span>{{ a.title }}</NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <div class="hd__actions">
        <a v-if="contact.phoneLink" :href="`tel:${contact.phoneLink}`" class="hd__tel" :aria-label="`Call ${contact.phone}`"><Icon name="phone" /><span>{{ contact.phone }}</span></a>
        <NuxtLink to="/contact" class="btn btn--grad hd__cta">Consultation</NuxtLink>
        <button class="hd__burger" :aria-expanded="open" aria-controls="menu" @click="open = !open">
          <span class="sr-only">{{ open ? 'Close menu' : 'Open menu' }}</span>
          <i /><i />
        </button>
      </div>
    </div>

    <div id="menu" class="mm" :inert="!open || undefined">
      <div class="wrap mm__inner">
        <nav class="mm__nav" aria-label="Mobile">
          <NuxtLink to="/" class="mm__link" :style="{ '--i': 0 }"><span>Home</span></NuxtLink>
          <NuxtLink v-for="(n, i) in nav" :key="n.to" :to="n.to" class="mm__link" :style="{ '--i': i + 1 }"><span>{{ n.label }}</span></NuxtLink>
        </nav>
        <div class="mm__foot">
          <a v-if="contact.phoneLink" :href="`tel:${contact.phoneLink}`"><Icon name="phone" /> {{ contact.phone }}</a>
          <a v-if="contact.whatsapp" :href="whatsapp()" target="_blank" rel="noopener"><Icon name="whatsapp" /> WhatsApp</a>
          <a v-if="contact.email" :href="`mailto:${contact.email}`"><Icon name="mail" /> {{ contact.email }}</a>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hd { position: fixed; top: 0; left: 0; right: 0; z-index: 900; color: #fff; transition: transform 0.6s var(--ease); }
.hd.is-hidden { transform: translateY(-100%); }
.hd::before { content: ''; position: absolute; inset: 0; background: rgba(6, 17, 14, 0.72); backdrop-filter: blur(16px) saturate(1.4); -webkit-backdrop-filter: blur(16px) saturate(1.4); border-bottom: 1px solid var(--line-d); opacity: 0; transition: opacity 0.5s; }
.hd.is-scrolled::before { opacity: 1; }
.hd.is-open::before { opacity: 0; }
.hd__bar { display: flex; align-items: center; justify-content: space-between; gap: 24px; height: 100px; position: relative; z-index: 2; transition: height 0.5s var(--ease); }
.hd.is-scrolled .hd__bar { height: 76px; }

.hd__logo { flex-shrink: 0; font-size: 44px; display: flex; transition: font-size 0.5s var(--ease); }
.is-scrolled .hd__logo { font-size: 38px; }

.hd__nav { display: flex; gap: 2px; }
.hd__item { position: relative; }
.hd__link { position: relative; display: block; padding: 12px 13px; font-size: 14.5px; font-weight: 500; color: rgba(255, 255, 255, 0.76); transition: color 0.4s; }
.hd__link span { position: relative; display: inline-block; overflow: hidden; vertical-align: top; }
.hd__link span::after { content: attr(data-t); position: absolute; left: 0; top: 100%; color: var(--lime); }
.hd__link span, .hd__link span::after { transition: transform 0.5s var(--ease); }
.hd__link:hover span { transform: translateY(-100%); }
.hd__link::before { content: ''; position: absolute; left: 50%; bottom: 3px; width: 4px; height: 4px; border-radius: 50%; background: var(--lime); transform: translateX(-50%) scale(0); transition: transform 0.4s var(--ease); }
.hd__link.is-active { color: #fff; }
.hd__link.is-active::before { transform: translateX(-50%) scale(1); }

/* mega menu */
.mega { position: absolute; left: 50%; top: 100%; padding-top: 14px; transform: translate(-50%, 8px); opacity: 0; visibility: hidden; transition: all 0.4s var(--ease); }
.has-mega:hover .mega, .has-mega:focus-within .mega { opacity: 1; visibility: visible; transform: translate(-50%, 0); }
.mega-off .mega { opacity: 0 !important; visibility: hidden !important; }
.mega__inner { width: 620px; padding: 26px; border-radius: 20px; background: rgba(10, 25, 21, 0.96); border: 1px solid var(--line-d); box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.6); backdrop-filter: blur(16px); }
.mega__title { color: var(--lime); margin: 0 0 14px; }
.mega__list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 2px 18px; }
.mega__list a { display: flex; gap: 12px; align-items: baseline; padding: 9px 10px; border-radius: 10px; font-size: 14.5px; color: rgba(255, 255, 255, 0.8); transition: background 0.3s, color 0.3s; }
.mega__list a .mono { font-size: 10px; color: var(--muted-d); }
.mega__list a:hover { background: rgba(168, 208, 62, 0.08); color: #fff; }

.hd__actions { display: flex; align-items: center; gap: 14px; }
.hd__tel { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: rgba(255, 255, 255, 0.8); transition: color 0.3s; }
.hd__tel:hover { color: var(--lime); }
.hd__tel svg { width: 16px; height: 16px; color: var(--lime); }
.hd__cta { padding: 12px 20px; font-size: 14px; }
.hd__burger { display: none; width: 48px; height: 48px; border-radius: 50%; background: rgba(255, 255, 255, 0.1); border: 1px solid var(--line-d); position: relative; }
.hd__burger i { position: absolute; left: 15px; right: 15px; height: 1.6px; background: #fff; transition: transform 0.5s var(--ease), right 0.5s var(--ease); }
.hd__burger i:first-of-type { top: 20px; }
.hd__burger i:last-of-type { top: 27px; right: 21px; }
.is-open .hd__burger i:first-of-type { transform: translateY(3.5px) rotate(45deg); }
.is-open .hd__burger i:last-of-type { right: 15px; transform: translateY(-3.5px) rotate(-45deg); }

.mm { position: fixed; inset: 0; z-index: 1; background: var(--night); clip-path: circle(0 at calc(100% - 48px) 48px); transition: clip-path 0.9s var(--ease-in-out), visibility 0s 0.9s; visibility: hidden; }
.is-open .mm { clip-path: circle(150% at calc(100% - 48px) 48px); visibility: visible; transition: clip-path 0.9s var(--ease-in-out); }
.mm__inner { height: 100%; display: flex; flex-direction: column; justify-content: space-between; padding-top: 120px; padding-bottom: 40px; overflow-y: auto; }
.mm__link { display: block; overflow: hidden; font-size: clamp(36px, 10vw, 56px); line-height: 1.15; letter-spacing: -0.04em; font-weight: 500; }
.mm__link span { display: inline-block; transform: translateY(105%); transition: transform 0.8s var(--ease); }
.is-open .mm__link span { transform: none; transition-delay: calc(0.3s + var(--i) * 0.05s); }
.mm__link.router-link-exact-active span { color: var(--lime); }
.mm__foot { display: flex; flex-direction: column; gap: 14px; margin-top: 30px; font-size: 15px; color: rgba(255, 255, 255, 0.75); opacity: 0; transition: opacity 0.6s 0.7s; }
.is-open .mm__foot { opacity: 1; }
.mm__foot a { display: inline-flex; align-items: center; gap: 12px; }
.mm__foot svg { width: 18px; height: 18px; color: var(--lime); }

@media (max-width: 1240px) { .hd__tel span { display: none; } }
@media (max-width: 1120px) {
  .hd__nav, .hd__tel { display: none; }
  .hd__burger { display: block; }
}
@media (max-width: 560px) {
  .hd__cta { display: none; }
  .hd__logo, .is-scrolled .hd__logo { font-size: 34px; }
  .hd__bar, .hd.is-scrolled .hd__bar { height: 76px; }
}
</style>
