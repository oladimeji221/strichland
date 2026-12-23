<script setup>
import { transition } from '~/composables/transition'
const { state } = transition
</script>

<template>
  <div class="pt" :class="`pt--${state}`" aria-hidden="true">
    <div class="pt__p pt__p--g" />
    <div class="pt__p pt__p--n"><div class="pt__mark"><LogoMark /></div></div>
  </div>
</template>

<style scoped>
.pt { position: fixed; inset: 0; z-index: 9400; pointer-events: none; }
.pt--idle { visibility: hidden; }
.pt__p { position: absolute; inset: 0; transform: translateY(100%); }
.pt__p--g { background: var(--grad); }
.pt__p--n { background: var(--night); display: grid; place-items: center; }
.pt__mark { width: 44px; opacity: 0; transform: scale(0.8) rotate(-30deg); transition: all 0.5s var(--ease); }
.pt--in { pointer-events: all; }
.pt--in .pt__p { transform: translateY(0); transition: transform 0.55s var(--ease-in-out); }
.pt--in .pt__p--n { transition-delay: 0.07s; }
.pt--in .pt__mark { opacity: 1; transform: none; transition-delay: 0.25s; }
.pt--out .pt__p { transform: translateY(-100%); transition: transform 0.65s var(--ease-in-out); }
.pt--out .pt__p--g { transition-delay: 0.08s; }
.pt--out .pt__mark { opacity: 0; transition-duration: 0.2s; }
</style>
