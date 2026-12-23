<script setup>
// The Strichland crescent mark, redrawn as vector from the original logo.
// draw: crescents sweep in one after another (used by the preloader / transitions).
import { useId } from 'vue'
defineProps({ mono: { type: String, default: '' }, draw: Boolean })
const id = `slg-${useId()}`
const crescents = [
  'M545 75A293 293 0 0 0 558 655A322 322 0 0 1 545 75Z',
  'M372 135A290 290 0 0 0 518 690A319 319 0 0 1 372 135Z',
  'M206 240A291 291 0 0 0 508 730A319 319 0 0 1 206 240Z',
  'M72 430A294 294 0 0 0 558 752A324 324 0 0 1 72 430Z',
]
</script>

<template>
  <svg class="lm" :class="{ 'lm--draw': draw }" viewBox="42 75 516 778" aria-hidden="true" focusable="false">
    <defs v-if="!mono">
      <linearGradient :id="id" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#2a9a80" />
        <stop offset=".5" stop-color="#55b06a" />
        <stop offset="1" stop-color="#a8d03e" />
      </linearGradient>
    </defs>
    <path v-for="(d, i) in crescents" :key="i" :d="d" :fill="mono || `url(#${id})`" :style="{ '--i': i }" />
  </svg>
</template>

<style scoped>
.lm { display: block; width: 100%; height: auto; overflow: visible; }
.lm path { transform-box: fill-box; transform-origin: 100% 50%; }
.lm--draw path { animation: crescent 1.1s var(--ease) both; animation-delay: calc(0.15s + var(--i) * 0.12s); }
@keyframes crescent {
  from { opacity: 0; transform: rotate(-38deg) scale(0.6); }
  to { opacity: 1; transform: none; }
}
</style>
