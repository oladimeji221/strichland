<script setup>
// Home hero: "The balance engine" — scales of justice drawn in light inside an engraved
// astrolabe. The beam follows the pointer on a spring; the pans swing with inertia; the
// labels on the pans cycle (Risk → Certainty …) and the scale settles in the client's favour.
import { ready } from '~/composables/ready'

const { contact, whatsapp } = useContact()

const root = ref(null)
const canvas = ref(null)
const beam = ref(null)
const panL = ref(null)
const panR = ref(null)
const drawn = ref(false)

const pairs = [
  ['Risk', 'Certainty'],
  ['Dispute', 'Resolution'],
  ['Complexity', 'Clarity'],
  ['Ambition', 'Compliance'],
  ['Uncertainty', 'Strategy'],
]
const pairIndex = ref(0)
const pair = computed(() => pairs[pairIndex.value])

const ringText = 'LAW · STRATEGY · RESULTS · INTEGRITY · ADVOCACY · PROFESSIONALISM · EXCELLENCE · '
const ticks = Array.from({ length: 72 }, (_, i) => i * 5)
const numerals = ['I', 'II', 'III', 'IV']

let raf = 0
let io
let pairTimer = 0
let settleTimer = 0

onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const el = root.value
  const start = () => { drawn.value = true }
  if (ready.value) start()
  else watch(ready, (v) => v && start(), { once: true })

  // ── physics ───────────────────────────────────────────────────────────────
  const PX = 400, PY = 270, ARM = 200
  let theta = 0, vel = 0, phi = 0, phiV = 0
  let target = 0, tip = 0.11, pointer = null, visible = true

  const setPose = () => {
    const c = Math.cos(theta), s = Math.sin(theta)
    beam.value?.setAttribute('transform', `rotate(${(theta * 180) / Math.PI} ${PX} ${PY})`)
    panL.value?.setAttribute('transform', `translate(${PX - ARM * c} ${PY - ARM * s}) rotate(${phi})`)
    panR.value?.setAttribute('transform', `translate(${PX + ARM * c} ${PY + ARM * s}) rotate(${phi})`)
  }

  const onMove = (e) => {
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    pointer = Math.max(-0.26, Math.min(0.26, (x - 0.5) * 0.62))
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const onLeave = () => { pointer = null }
  el.addEventListener('pointermove', onMove, { passive: true })
  el.addEventListener('pointerleave', onLeave)

  // labels: rebalance, swap the words, then tip toward the outcome side again
  const cycle = () => {
    tip = 0
    settleTimer = setTimeout(() => {
      pairIndex.value = (pairIndex.value + 1) % pairs.length
      tip = 0.11
    }, 1100)
  }
  if (!reduce) pairTimer = setInterval(cycle, 4600)

  // ── particles ─────────────────────────────────────────────────────────────
  const cv = canvas.value
  const ctx = cv.getContext('2d')
  let W = 0, H = 0, dots = []
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  const resize = () => {
    W = el.clientWidth; H = el.clientHeight
    cv.width = W * dpr; cv.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const n = W < 700 ? 28 : 64
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 0.4 + Math.random() * 1.4, s: 0.12 + Math.random() * 0.35,
      a: 0.15 + Math.random() * 0.5, t: Math.random() * Math.PI * 2,
      c: Math.random() > 0.5 ? '168,208,62' : '53,180,135',
    }))
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(el)

  const drawDots = (time) => {
    ctx.clearRect(0, 0, W, H)
    for (const d of dots) {
      d.y -= d.s
      d.x += Math.sin(time / 2400 + d.t) * 0.12
      if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W }
      const tw = 0.6 + 0.4 * Math.sin(time / 700 + d.t)
      ctx.beginPath()
      ctx.fillStyle = `rgba(${d.c},${d.a * tw})`
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const frame = (time) => {
    raf = requestAnimationFrame(frame)
    if (!visible) return
    const idle = Math.sin(time / 1700) * 0.012
    target = pointer ?? tip + idle
    const acc = (target - theta) * 0.035
    vel = (vel + acc) * 0.9
    theta += vel
    phiV += -phi * 0.03 - vel * 16
    phiV *= 0.93
    phi += phiV
    setPose()
    drawDots(time)
  }

  if (reduce) {
    theta = 0.08
    setPose()
    drawDots(0)
  } else {
    raf = requestAnimationFrame(frame)
    io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 })
    io.observe(el)
  }

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    clearInterval(pairTimer)
    clearTimeout(settleTimer)
    io?.disconnect()
    ro.disconnect()
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerleave', onLeave)
  })
})
</script>

<template>
  <section ref="root" class="hero" :class="{ 'is-drawn': drawn }">
    <canvas ref="canvas" class="hero__dust" aria-hidden="true" />
    <div class="grid-bg" aria-hidden="true" />
    <div class="hero__spot" aria-hidden="true" />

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
      </div>

      <div class="hero__stage" aria-hidden="true">
        <svg class="scales" viewBox="0 0 800 800">
          <defs>
            <linearGradient id="hb-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#1f9d78" />
              <stop offset=".55" stop-color="#5fbb62" />
              <stop offset="1" stop-color="#a8d03e" />
            </linearGradient>
            <linearGradient id="hb-bowl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#a8d03e" stop-opacity=".28" />
              <stop offset="1" stop-color="#1f9d78" stop-opacity="0" />
            </linearGradient>
            <radialGradient id="hb-core" cx=".5" cy=".5" r=".5">
              <stop offset="0" stop-color="#5fbb62" stop-opacity=".28" />
              <stop offset="1" stop-color="#5fbb62" stop-opacity="0" />
            </radialGradient>
            <path id="hb-ring" d="M400 400m-318 0a318 318 0 1 1 636 0a318 318 0 1 1-636 0" />
          </defs>

          <circle cx="400" cy="400" r="300" fill="url(#hb-core)" />

          <!-- astrolabe -->
          <g class="ring ring--a">
            <circle cx="400" cy="400" r="372" class="ln ln--ticks" pathLength="1" />
          </g>
          <circle cx="400" cy="400" r="344" class="ln ln--faint" pathLength="1" />
          <g class="ring ring--scan">
            <circle cx="400" cy="400" r="344" class="ln ln--scan" pathLength="100" />
          </g>
          <g class="ring ring--b">
            <text class="ring__text"><textPath href="#hb-ring">{{ ringText }}{{ ringText }}</textPath></text>
          </g>
          <g class="ring ring--c">
            <line v-for="a in ticks" :key="a" x1="400" :y1="400 - 296" x2="400" :y2="400 - (a % 30 === 0 ? 282 : 290)" :transform="`rotate(${a} 400 400)`" class="tick" :class="{ 'tick--major': a % 30 === 0 }" />
            <text v-for="(n, i) in numerals" :key="n" x="400" y="138" class="numeral" :transform="`rotate(${i * 90 + 45} 400 400)`">§ {{ n }}</text>
          </g>

          <!-- scales -->
          <g class="scale">
            <path class="ln ln--draw" pathLength="1" d="M400 262V604" style="--d: .25s" />
            <path class="ln ln--draw ln--thin" pathLength="1" d="M393 300V596M407 300V596" style="--d: .35s" />
            <path class="ln ln--draw" pathLength="1" d="M352 604h96l30 30H322Z" style="--d: .45s" />
            <path class="ln ln--draw" pathLength="1" d="M292 650h216" style="--d: .55s" />
            <path class="ln ln--draw" pathLength="1" d="M400 222l12 16-12 16-12-16Z" style="--d: .2s" />

            <g ref="beam">
              <path class="ln ln--draw ln--beam" pathLength="1" d="M200 272Q400 246 600 272" style="--d: .6s" />
              <circle cx="200" cy="272" r="5" class="dot" />
              <circle cx="600" cy="272" r="5" class="dot" />
            </g>
            <circle cx="400" cy="270" r="9" class="ln ln--draw hub" pathLength="1" style="--d: .5s" />
            <circle cx="400" cy="270" r="3.5" class="dot" />

            <g ref="panL" transform="translate(200 270)">
              <path class="ln ln--draw ln--thin" pathLength="1" d="M0 0L-72 150M0 0L72 150M0 0V150" style="--d: .85s" />
              <path class="bowl" d="M-86 150Q0 222 86 150Z" />
              <path class="ln ln--draw" pathLength="1" d="M-90 150H90M-86 150Q0 222 86 150" style="--d: 1s" />
              <Transition name="lbl" mode="out-in">
                <text :key="pair[0]" class="pan-label" y="250">{{ pair[0] }}</text>
              </Transition>
            </g>
            <g ref="panR" transform="translate(600 270)">
              <path class="ln ln--draw ln--thin" pathLength="1" d="M0 0L-72 150M0 0L72 150M0 0V150" style="--d: .85s" />
              <path class="bowl bowl--win" d="M-86 150Q0 222 86 150Z" />
              <path class="ln ln--draw" pathLength="1" d="M-90 150H90M-86 150Q0 222 86 150" style="--d: 1s" />
              <Transition name="lbl" mode="out-in">
                <text :key="pair[1]" class="pan-label pan-label--win" y="250">{{ pair[1] }}</text>
              </Transition>
            </g>
          </g>
        </svg>
        <p class="hero__caption"><span class="serif">We tip the balance</span> in your favour.</p>
      </div>
    </div>

    <div class="wrap hero__foot">
      <span class="mono">§ Corporate · Energy · Real estate · Disputes</span>
      <span class="hero__scroll mono" aria-hidden="true"><i />Scroll</span>
      <span class="mono hero__ta">Updates within 24 hours</span>
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; min-height: 100svh; display: flex; flex-direction: column; justify-content: center; overflow: hidden; background: radial-gradient(120% 90% at 70% 40%, #0d221c 0%, var(--night) 62%); color: #e6efea; padding: 140px 0 0; isolation: isolate; }
.hero__dust { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; }
.hero__spot { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: radial-gradient(520px circle at var(--mx, 70%) var(--my, 40%), rgba(95, 187, 98, 0.09), transparent 70%); }

.hero__inner { display: grid; grid-template-columns: 1.02fr 0.98fr; align-items: center; gap: clamp(20px, 4vw, 60px); flex: 1; }

.hero__title { font-size: clamp(56px, 8.6vw, 142px); line-height: 0.92; letter-spacing: -0.055em; font-weight: 500; }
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

.hero__stage { position: relative; }
.scales { width: 100%; height: auto; max-height: 76svh; overflow: visible; display: block; margin: 0 auto; }
.hero__caption { position: absolute; left: 50%; bottom: 3%; transform: translateX(-50%); margin: 0; white-space: nowrap; font-size: 15px; color: var(--muted-d); opacity: 0; transition: opacity 1.2s 1.6s; }
.hero__caption .serif { font-size: 1.3em; color: #fff; }
.is-drawn .hero__caption { opacity: 1; }

/* strokes */
.ln { fill: none; stroke: url(#hb-g); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.ln--thin { stroke-width: 1; opacity: 0.7; }
.ln--beam { stroke-width: 3; }
.ln--faint { stroke: rgba(226, 236, 231, 0.1); stroke-width: 1; }
.ln--ticks { stroke: rgba(168, 208, 62, 0.35); stroke-width: 8; stroke-dasharray: 0.0015 0.0085; stroke-linecap: butt; }
.ln--scan { stroke-width: 1.5; stroke-dasharray: 14 86; filter: drop-shadow(0 0 6px rgba(168, 208, 62, 0.8)); }
.ln--draw { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1.6s var(--ease-in-out); transition-delay: var(--d, 0s); }
.is-drawn .ln--draw { stroke-dashoffset: 0; }
.hub { fill: var(--night); }
.dot { fill: #a8d03e; opacity: 0; transition: opacity 0.6s 1.2s; }
.is-drawn .dot { opacity: 1; }
.bowl { fill: url(#hb-bowl); opacity: 0; transition: opacity 1s 1.4s; }
.bowl--win { filter: drop-shadow(0 0 18px rgba(168, 208, 62, 0.35)); }
.is-drawn .bowl { opacity: 1; }
.scale { filter: drop-shadow(0 0 10px rgba(95, 187, 98, 0.25)); }

.pan-label { font-family: var(--f-mono); font-size: 15px; letter-spacing: 0.22em; text-transform: uppercase; text-anchor: middle; fill: rgba(226, 236, 231, 0.55); }
.pan-label--win { fill: #a8d03e; }
.lbl-enter-active, .lbl-leave-active { transition: opacity 0.45s, transform 0.45s var(--ease); }
.lbl-enter-from { opacity: 0; transform: translateY(10px); }
.lbl-leave-to { opacity: 0; transform: translateY(-10px); }

/* rings */
.ring { transform-origin: 400px 400px; opacity: 0; transition: opacity 1.4s 0.4s; }
.is-drawn .ring { opacity: 1; }
.ring--a { animation: spin 140s linear infinite; }
.ring--b { animation: spin 200s linear infinite reverse; }
.ring--c { animation: spin 260s linear infinite; }
.ring--scan { animation: spin 9s linear infinite; }
.ring__text { font-family: var(--f-mono); font-size: 11.5px; letter-spacing: 0.32em; fill: rgba(226, 236, 231, 0.34); }
.tick { stroke: rgba(226, 236, 231, 0.18); stroke-width: 1; }
.tick--major { stroke: rgba(168, 208, 62, 0.6); stroke-width: 1.5; }
.numeral { font-family: var(--f-serif); font-style: italic; font-size: 18px; text-anchor: middle; fill: rgba(226, 236, 231, 0.45); }
@keyframes spin { to { transform: rotate(360deg); } }

.hero__foot { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding-top: 28px; padding-bottom: 30px; color: var(--muted-d); border-top: 1px solid var(--line-d); margin-top: 30px; }
.hero__scroll { display: inline-flex; align-items: center; gap: 12px; }
.hero__scroll i { width: 1px; height: 34px; background: linear-gradient(var(--lime), transparent); position: relative; overflow: hidden; }
.hero__scroll i::after { content: ''; position: absolute; left: 0; top: -40%; width: 1px; height: 40%; background: #fff; animation: drop 2.2s var(--ease-in-out) infinite; }
@keyframes drop { to { top: 110%; } }

@media (max-width: 1024px) {
  .hero__inner { grid-template-columns: 1fr; }
  .hero__stage { position: absolute; z-index: -1; right: -18%; top: 50%; width: min(115vw, 780px); transform: translateY(-50%); opacity: 0.4; }
  .hero__caption { display: none; }
  .hero__copy { padding: 40px 0 20px; }
}
@media (max-width: 640px) {
  .hero { padding-top: 110px; }
  .hero__stage { right: -40%; top: 34%; width: 140vw; opacity: 0.32; }
  .hero__foot .mono:first-child, .hero__ta { display: none; }
  .hero__foot { justify-content: center; }
  .hero__cta .btn { flex: 1 1 auto; justify-content: center; }
}
</style>
