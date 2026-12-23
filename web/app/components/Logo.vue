<script setup>
// Full lockup: crescent mark + "STRICHLAND / LAW PRACTICE" wordmark (Jost).
import LogoMark from './LogoMark.vue'
defineProps({ light: Boolean })
</script>

<template>
  <span class="logo" :class="{ 'logo--light': light }">
    <span class="logo__mark"><LogoMark /></span>
    <svg class="logo__word" viewBox="0 0 1000 400" aria-hidden="true" focusable="false">
      <text x="0" y="178" textLength="1000" lengthAdjust="spacingAndGlyphs">STRICHLAND</text>
      <text x="0" y="388" textLength="1000" lengthAdjust="spacingAndGlyphs">LAW PRACTICE</text>
    </svg>
    <span class="sr-only">Strichland Law Practice</span>
  </span>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; gap: 0.62em; font-size: 46px; height: 1em; }
.logo__mark { height: 1em; width: 0.664em; flex-shrink: 0; }
.logo__word { height: 0.78em; width: auto; aspect-ratio: 1000 / 400; overflow: visible; }
.logo__word text { font-family: var(--f-mark); font-size: 236px; font-weight: 400; fill: #5d6461; transition: fill 0.5s; }
.logo--light .logo__word text { fill: #fff; }
</style>
