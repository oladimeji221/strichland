<script setup>
// Full lockup: crescent mark + "STRICHLAND / LAW PRACTICE" wordmark (Jost).
import LogoMark from './LogoMark.vue'
defineProps({ light: Boolean })
</script>

<template>
  <span class="logo" :class="{ 'logo--light': light }">
    <span class="logo__mark"><LogoMark /></span>
    <!-- proportions follow the original logo: two light, evenly spaced lines of equal width -->
    <svg class="logo__word" viewBox="0 0 1000 275" aria-hidden="true" focusable="false">
      <text x="0" y="113" font-size="160" textLength="1000" lengthAdjust="spacing">STRICHLAND</text>
      <text x="0" y="273" font-size="150" textLength="1000" lengthAdjust="spacing">LAW PRACTICE</text>
    </svg>
    <span class="sr-only">Strichland Law Practice</span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 0.16em; font-size: 46px; height: 1em; }
.logo__mark { height: 1em; width: 0.664em; flex-shrink: 0; }
.logo__word { height: 0.56em; width: auto; aspect-ratio: 1000 / 275; overflow: visible; }
.logo__word text { font-family: var(--f-mark); font-weight: 350; fill: #666a68; transition: fill 0.5s; }
.logo--light .logo__word text { fill: #fff; }
</style>
