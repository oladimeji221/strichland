<script setup>
// "Inside the firm": the real office photos on a strip that drifts with scroll.
import { useScrollProgress } from '~/composables/scroll'
import * as img from '~/content/images'
const photos = [
  { src: img.reception, alt: 'Strichland reception with the firm logo', w: 1.2 },
  { src: img.library, alt: 'Law library and reading lounge' },
  { src: img.boardroom, alt: 'Boardroom with a living-moss table', w: 1.2 },
  { src: img.workspace, alt: 'Open-plan workspace' },
  { src: img.lounge, alt: 'Client lounge', w: 1.1 },
  { src: img.libraryDesks, alt: 'Library desks' },
  { src: img.study, alt: 'Quiet study booths' },
]
const el = ref(null)
const p = useScrollProgress(el, 'through')
</script>

<template>
  <div ref="el" class="os">
    <div class="os__track" :style="{ transform: `translate3d(${-p * 32}%, 0, 0)` }">
      <figure v-for="ph in photos" :key="ph.src" class="os__item media" :style="{ flexGrow: ph.w || 1 }">
        <img :src="ph.src" :alt="ph.alt" loading="lazy" width="1024" height="846" />
      </figure>
    </div>
  </div>
</template>

<style scoped>
.os { overflow: hidden; padding: 10px 0; }
.os__track { display: flex; gap: 18px; width: 190vw; will-change: transform; padding-left: var(--gutter); }
.os__item { flex: 1 1 0; height: clamp(240px, 34vw, 480px); margin: 0; }
.os__item:nth-child(even) { margin-top: clamp(30px, 5vw, 80px); }
@media (max-width: 700px) { .os__track { width: 420vw; } }
</style>
