<script setup>
// Brand intro on the first page view of a visit (skipped on later pages and repeat views).
// A pure-CSS fallback hides it after a few seconds even if JavaScript never runs.
import { ready } from '~/composables/ready'

const phase = ref('in') // in → out → done
useHead({
  script: [{ key: 'intro', innerHTML: "try{if(sessionStorage.getItem('sl-intro'))document.documentElement.classList.add('no-intro')}catch(e){}" }],
})

onMounted(() => {
  const seen = (() => { try { return sessionStorage.getItem('sl-intro') } catch { return '1' } })()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (seen || reduce) {
    phase.value = 'done'
    ready.value = true
    return
  }
  try { sessionStorage.setItem('sl-intro', '1') } catch {}
  document.body.classList.add('is-locked')
  setTimeout(() => {
    phase.value = 'out'
    document.body.classList.remove('is-locked')
    setTimeout(() => (ready.value = true), 250)
    setTimeout(() => (phase.value = 'done'), 1200)
  }, 1500)
})
</script>

<template>
  <div v-if="phase !== 'done'" class="pre" :class="`pre--${phase}`" aria-hidden="true">
    <div class="pre__panel pre__panel--g" />
    <div class="pre__panel pre__panel--n">
      <div class="pre__inner">
        <div class="pre__mark"><LogoMark draw /></div>
        <p class="pre__line mono"><span>Law · Strategy · Results</span></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pre { position: fixed; inset: 0; z-index: 9500; pointer-events: none; animation: pre-failsafe 0.01s linear 4.5s forwards; }
@keyframes pre-failsafe { to { visibility: hidden; } }
.pre__panel { position: absolute; inset: 0; transition: transform 1s var(--ease-in-out); }
.pre__panel--g { background: var(--grad); }
.pre__panel--n { background: var(--night); display: grid; place-items: center; }
.pre--out .pre__panel--n { transform: translateY(-100%); }
.pre--out .pre__panel--g { transform: translateY(-100%); transition-delay: 0.12s; }
.pre__inner { text-align: center; transition: opacity 0.4s, transform 0.9s var(--ease-in-out); }
.pre--out .pre__inner { opacity: 0; transform: translateY(-50px); }
.pre__mark { width: 64px; margin: 0 auto 30px; }
.pre__line { overflow: hidden; margin: 0; color: rgba(255, 255, 255, 0.7); letter-spacing: 0.3em; }
.pre__line span { display: inline-block; transform: translateY(110%); animation: up 0.9s var(--ease) 0.6s forwards; }
@keyframes up { to { transform: none; } }
</style>

<style>
/* Unscoped on purpose: Vue's scoped :global(x) y compiles to just x, which would hide <html>. */
html.no-intro .pre { display: none; }
</style>
