<script setup>
// Home hero: a large real-time 3D scales of justice (app/utils/justiceScene.js). The beam
// follows the pointer on a spring, the pans swing with inertia, and the labels under the pans
// cycle (Risk → Certainty …) while the scale settles in the client's favour.
// A pre-rendered still of the same scale (assets/photos/hero-scales.webp, same camera) shows
// at once and stays put where WebGL is unavailable; the live canvas cross-fades over it.
// Behind everything, the slowly turning astrolabe rings (the hero's earlier line art) fill the
// hero very faintly.
import { ready } from '~/composables/ready'
import poster from '~/assets/photos/hero-scales.webp'

const ringText = 'LAW · STRATEGY · RESULTS · INTEGRITY · ADVOCACY · PROFESSIONALISM · EXCELLENCE · '
const ticks = Array.from({ length: 72 }, (_, i) => i * 5)
const numerals = ['I', 'II', 'III', 'IV']

const { contact, whatsapp } = useContact()
const site = useSite()
const proof = computed(() => (site.value.stats || []).slice(0, 3))


const root = ref(null)
const stage = ref(null)
const lblL = ref(null)
const lblR = ref(null)
const drawn = ref(false)
const live = ref(false)
const gl = ref(false)

const pairs = [
  ['Risk', 'Certainty'],
  ['Dispute', 'Resolution'],
  ['Complexity', 'Clarity'],
  ['Ambition', 'Compliance'],
  ['Uncertainty', 'Strategy'],
]
const pairIndex = ref(1)
const pair = computed(() => pairs[pairIndex.value])

let scene = null
let io
let pairTimer = 0
let settleTimer = 0
let disposed = false

onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const el = root.value

  const start = async () => {
    drawn.value = true
    try {
      scene = await createJusticeScene(stage.value, {
        reduce,
        intro: false,
        atmosphere: !window.__SL_POSTER_CAPTURE,
        onFrame: ({ left, right, intro }) => {
          gl.value = true
          if (lblL.value) lblL.value.style.transform = `translate(${left.x}px, ${left.y}px)`
          if (lblR.value) lblR.value.style.transform = `translate(${right.x}px, ${right.y}px)`
          if (intro > 0.6 && !live.value) live.value = true
        },
      })
      if (disposed) return scene.destroy()
      if (reduce) live.value = true
      io = new IntersectionObserver(([e]) => scene?.setRunning(e.isIntersecting), { threshold: 0 })
      io.observe(el)
    } catch {
      /* no WebGL: the copy stands on its own */
    }
  }
  if (ready.value) start()
  else watch(ready, (v) => v && start(), { once: true })


  const onMove = (e) => {
    const r = el.getBoundingClientRect()
    const s = stage.value.getBoundingClientRect()
    scene?.setPointer(((e.clientX - s.left) / s.width - 0.5) * 2, -((e.clientY - r.top) / r.height - 0.5) * 2)
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const onLeave = () => scene?.setPointer(null)
  el.addEventListener('pointermove', onMove, { passive: true })
  el.addEventListener('pointerleave', onLeave)

  // scroll: as the hero leaves, the scale tips home, the camera circles and the rings turn
  let scrollRaf = 0
  const onScroll = () => {
    if (scrollRaf) return
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0
      const p = Math.max(0, Math.min(1, -el.getBoundingClientRect().top / el.offsetHeight))
      if (!reduce) el.style.setProperty('--sp', p.toFixed(4))
      scene?.setScroll(p)
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  // rebalance, swap the words, then tip toward the outcome side again
  const cycle = () => {
    scene?.setTip(0)
    settleTimer = setTimeout(() => {
      pairIndex.value = (pairIndex.value + 1) % pairs.length
      scene?.setTip(0.12)
    }, 1200)
  }
  if (!reduce) pairTimer = setInterval(cycle, 5200)

  onBeforeUnmount(() => {
    disposed = true
    clearInterval(pairTimer)
    clearTimeout(settleTimer)
    io?.disconnect()
    scene?.destroy()
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('scroll', onScroll)
    cancelAnimationFrame(scrollRaf)
  })
})
</script>

<template>
  <section ref="root" class="hero" :class="{ 'is-drawn': drawn, 'is-live': live, 'is-gl': gl }">
    <div class="hero__spot" aria-hidden="true" />
    <svg class="hero__astro" viewBox="0 0 800 800" aria-hidden="true" focusable="false">
      <defs><path id="hb-ring" d="M400 400m-318 0a318 318 0 1 1 636 0a318 318 0 1 1-636 0" /></defs>
      <g class="ring ring--a"><circle cx="400" cy="400" r="372" class="ln ln--ticks" pathLength="1" /></g>
      <circle cx="400" cy="400" r="344" class="ln ln--faint" />
      <g class="ring ring--scan"><circle cx="400" cy="400" r="344" class="ln ln--scan" pathLength="100" /></g>
      <g class="ring ring--b"><text class="ring__text"><textPath href="#hb-ring">{{ ringText }}{{ ringText }}</textPath></text></g>
      <g class="ring ring--c">
        <line v-for="a in ticks" :key="a" x1="400" :y1="104" x2="400" :y2="a % 30 === 0 ? 118 : 110" :transform="`rotate(${a} 400 400)`" class="tick" :class="{ 'tick--major': a % 30 === 0 }" />
        <text v-for="(n, i) in numerals" :key="n" x="400" y="138" class="numeral" :transform="`rotate(${i * 90 + 45} 400 400)`">§ {{ n }}</text>
      </g>
      <circle cx="400" cy="400" r="226" class="ln ln--faint" />
      <g class="ring ring--d"><circle cx="400" cy="400" r="200" class="ln ln--ticks ln--ticks-s" pathLength="1" /></g>
    </svg>
    <div class="hero__halo" aria-hidden="true" />
    <div ref="stage" class="hero__stage" aria-hidden="true">
      <img class="hero__poster" :src="poster" alt="" width="1800" height="1125" fetchpriority="high" decoding="async">
      <span ref="lblL" class="pan-label"><Transition name="lbl" mode="out-in"><span :key="pair[0]">{{ pair[0] }}</span></Transition></span>
      <span ref="lblR" class="pan-label pan-label--win"><Transition name="lbl" mode="out-in"><span :key="pair[1]">{{ pair[1] }}</span></Transition></span>
    </div>

    <div class="wrap hero__inner">
      <div class="hero__copy">
        <h1 class="hero__title">
          <span class="hero__kicker"><i />Strichland Law Practice · Lagos law firm</span>
          <span class="hero__line"><span>Law.</span></span>
          <span class="hero__line"><span>Strategy.</span></span>
          <span class="hero__line"><span><em>Results.</em></span></span>
        </h1>
        <p class="hero__lead">Your trusted legal partner for complex business and personal matters. We combine expertise, integrity and strategic thinking so you can move forward with confidence.</p>
        <div class="hero__cta">
          <NuxtLink to="/contact" class="btn btn--grad">Book a consultation <Icon name="arrow" /></NuxtLink>
          <a v-if="contact.whatsapp" :href="whatsapp()" target="_blank" rel="noopener" class="btn btn--ghost on-dark"><Icon name="whatsapp" /> WhatsApp us</a>
        </div>
        <ul class="hero__proof" aria-label="At a glance">
          <li v-for="s in proof" :key="s.label"><b>{{ s.value }}{{ s.suffix }}</b>{{ s.label }}</li>
        </ul>
      </div>
    </div>

    <div class="wrap hero__foot">
      <p class="hero__caption"><span class="serif">We tip the balance</span> in your favour.</p>
      <span class="mono hero__ta">§ Corporate · Energy · Real estate · Disputes</span>
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; min-height: 100svh; display: flex; flex-direction: column; justify-content: center; overflow: hidden; background: radial-gradient(120% 90% at 70% 40%, #0d221c 0%, var(--night) 62%); color: #e6efea; padding: 140px 0 0; isolation: isolate; }
.hero__spot { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: radial-gradient(520px circle at var(--mx, 70%) var(--my, 40%), rgba(95, 187, 98, 0.09), transparent 70%); }

.hero__inner { display: grid; grid-template-columns: minmax(0, 0.95fr) 1.05fr; align-items: center; gap: clamp(20px, 4vw, 60px); flex: 1; }

.hero__title { font-size: clamp(52px, 8vw, 132px); line-height: 0.98; letter-spacing: -0.035em; font-weight: 500; }
.hero__kicker i { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--grad); margin-right: 12px; vertical-align: 1px; box-shadow: 0 0 12px rgba(168, 208, 62, 0.8); }
.hero__kicker { display: block; font-family: var(--f-mono); font-size: 13px; letter-spacing: 0.12em; text-transform: uppercase; line-height: 1.4; color: var(--lime); font-weight: 400; margin-bottom: 22px; opacity: 0; transition: opacity 1s 0.3s; }
.hero__line { display: block; overflow: hidden; padding-bottom: 0.06em; }
.hero__line > span { display: inline-block; transform: translateY(105%); transition: transform 1.3s var(--ease); }
.hero__line:nth-child(3) > span { transition-delay: 0.08s; }
.hero__line:nth-child(4) > span { transition-delay: 0.16s; }
.hero__title em { font-size: 1.08em; letter-spacing: -0.02em; }
.hero__lead { margin: 36px 0 40px; max-width: 44ch; font-size: clamp(17px, 1.3vw, 20px); color: var(--muted-d); opacity: 0; transform: translateY(18px); transition: all 1.1s var(--ease) 0.45s; }
.hero__cta { display: flex; flex-wrap: wrap; gap: 14px; opacity: 0; transform: translateY(18px); transition: all 1.1s var(--ease) 0.6s; }

.is-drawn .hero__lead, .is-drawn .hero__cta { opacity: 1; transform: none; }
.is-drawn .hero__kicker { opacity: 1; }
.is-drawn .hero__line > span { transform: none; }

/* 3D stage: the right side of the hero, bleeding past the copy */
.hero__stage { position: absolute; z-index: -1; top: 0; bottom: 0; right: 0; width: 58vw; pointer-events: none; -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 22%, #000 88%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 22%, #000 88%, transparent 100%); }
.hero__stage :deep(canvas) { width: 100% !important; height: 100% !important; display: block; opacity: 0; transition: opacity 1.6s; }
.is-gl .hero__stage :deep(canvas) { opacity: 1; }

/* the turning astrolabe, large and faint, centred on the scale */
.hero__astro { position: absolute; z-index: -2; top: 50%; right: 29vw; width: max(118svh, 860px); aspect-ratio: 1; transform: translate(50%, -50%) rotate(calc(var(--sp, 0) * 110deg)); pointer-events: none; overflow: visible; opacity: 0; transition: opacity 2s 0.3s; }
.is-drawn .hero__astro { opacity: 0.4; }
.ln { fill: none; stroke-linecap: round; }
.ln--faint { stroke: rgba(226, 236, 231, 0.1); stroke-width: 1; }
.ln--ticks { stroke: rgba(168, 208, 62, 0.35); stroke-width: 8; stroke-dasharray: 0.0015 0.0085; stroke-linecap: butt; }
.ln--ticks-s { stroke: rgba(226, 236, 231, 0.18); stroke-width: 5; stroke-dasharray: 0.001 0.009; }
.ln--scan { stroke: #a8d03e; stroke-width: 1.5; stroke-dasharray: 14 86; filter: drop-shadow(0 0 6px rgba(168, 208, 62, 0.8)); }
.ring { transform-origin: 400px 400px; }
.ring--a { animation: spin 140s linear infinite; }
.ring--b { animation: spin 200s linear infinite reverse; }
.ring--c { animation: spin 260s linear infinite; }
.ring--d { animation: spin 180s linear infinite reverse; }
.ring--scan { animation: spin 9s linear infinite; }
.ring__text { font-family: var(--f-mono); font-size: 11.5px; letter-spacing: 0.32em; fill: rgba(226, 236, 231, 0.34); }
.tick { stroke: rgba(226, 236, 231, 0.18); stroke-width: 1; }
.tick--major { stroke: rgba(168, 208, 62, 0.6); stroke-width: 1.5; }
.numeral { font-family: var(--f-serif); font-style: italic; font-size: 18px; text-anchor: middle; fill: rgba(226, 236, 231, 0.45); }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .ring { animation: none; } }
/* the still was rendered on a 1.6:1 stage with the same camera: match it by height, centred */
.hero__stage { container-type: size; }
.hero__poster { position: absolute; top: 0; left: 50%; height: 100%; width: auto; max-width: none; transform: translateX(-50%); opacity: 0; transition: opacity 1.6s; pointer-events: none; user-select: none; }
.is-drawn .hero__poster { opacity: 1; }
.is-gl .hero__poster { opacity: 0; }
/* narrow stages use a wider lens (fov 38 vs 30): tan(15°) / tan(19°) */
@container (aspect-ratio < 0.85) { .hero__poster { transform: translateX(-50%) scale(0.778); } }
.hero__halo { position: absolute; z-index: -2; right: 4vw; top: 50%; width: min(60vw, 900px); aspect-ratio: 1; transform: translateY(-46%); border-radius: 50%; background: radial-gradient(closest-side, rgba(95, 187, 98, 0.16), rgba(31, 157, 120, 0.06) 55%, transparent 72%); pointer-events: none; }
.hero__caption { margin: 0; font-size: 15px; color: var(--muted-d); opacity: 0; transition: opacity 1.2s 1.4s; }
.hero__caption .serif { font-size: 1.3em; color: #fff; }
.is-drawn .hero__caption { opacity: 1; }

/* trust strip: the headline numbers from the dashboard */
.hero__proof { list-style: none; margin: 40px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); max-width: 560px; gap: 0; font-size: 13px; color: var(--muted-d); opacity: 0; transform: translateY(14px); transition: all 1.1s var(--ease) 0.8s; }
.is-drawn .hero__proof { opacity: 1; transform: none; }
.hero__proof li { display: flex; flex-direction: column; gap: 4px; line-height: 1.35; padding-right: 18px; }
.hero__proof li + li { padding-left: 20px; border-left: 1px solid var(--line-d); }
.hero__proof b { font-size: 26px; line-height: 1.1; font-weight: 500; color: #f3f1ea; letter-spacing: -0.02em; }

/* scroll: the copy drifts up and fades as the hero leaves */
.hero__inner { transform: translateY(calc(var(--sp, 0) * -70px)); opacity: calc(1 - var(--sp, 0) * 1.3); }

.pan-label { position: absolute; left: 0; top: 0; margin: 0; white-space: nowrap; font-family: var(--f-mono); font-size: 13px; letter-spacing: 0.24em; text-transform: uppercase; color: rgba(226, 236, 231, 0.6); opacity: 0; transition: opacity 0.8s; will-change: transform; }
.pan-label > span { display: inline-block; transform: translateX(-50%); }
.pan-label--win { color: var(--lime); text-shadow: 0 0 18px rgba(168, 208, 62, 0.45); }
.is-live .pan-label { opacity: 1; }
.lbl-enter-active, .lbl-leave-active { transition: opacity 0.45s, filter 0.45s; }
.lbl-enter-from, .lbl-leave-to { opacity: 0; filter: blur(4px); }

.hero__foot { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding-top: 28px; padding-bottom: 30px; color: var(--muted-d); border-top: 1px solid var(--line-d); margin-top: 30px; }

@media (max-width: 1024px) {
  /* small screens: the scale and its rings become a dimmed layer behind the headline */
  .hero__inner { grid-template-columns: 1fr; flex: 1; }
  .hero__copy { padding: 20px 0 20px; }
  .hero__stage { inset: auto; left: 0; right: 0; top: 50%; width: 100%; height: min(112vw, 100%); transform: translateY(-46%); opacity: 0.3; -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 18%, #000 80%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 12%, #000 84%, transparent 100%); }
  .pan-label { display: none; }
  .hero__astro { right: 50%; top: 52%; width: max(135vw, 560px); transform: translate(50%, -50%) rotate(calc(var(--sp, 0) * 110deg)); }
  .is-drawn .hero__astro { opacity: 0.3; }
  .hero__halo { right: 50%; top: 50%; transform: translate(50%, -50%); width: 130vw; }
}
@media (max-width: 640px) {
  .hero__proof { font-size: 12px; }
  .hero__proof li { padding-right: 10px; }
  .hero__proof li + li { padding-left: 12px; }
  .hero__proof b { font-size: 20px; }
  .hero { padding-top: 110px; }
  .hero__foot { display: none; }
  .hero { padding-bottom: 40px; }
  .hero__cta .btn { flex: 1 1 auto; justify-content: center; }
}
</style>
