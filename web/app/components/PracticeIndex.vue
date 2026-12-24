<script setup>
// Practice areas as an index. On hover, the row's photo opens in its own slot between the
// title and the tagline, so it never covers the text.
import { practiceAreas } from '~/content/firm'
import { practiceImages } from '~/content/images'

defineProps({ dark: Boolean })
const pad = (n) => String(n).padStart(2, '0')
</script>

<template>
  <div class="pi" :class="{ 'pi--dark': dark }">
    <NuxtLink
      v-for="(a, i) in practiceAreas"
      :key="a.slug"
      v-reveal="i * 40"
      :to="`/practice-areas/${a.slug}`"
      class="pi__row"
    >
      <span class="pi__n mono">{{ pad(i + 1) }}</span>
      <span class="pi__title">{{ a.title }}</span>
      <img class="pi__thumb" :src="practiceImages[a.slug]" alt="" loading="lazy" width="120" height="90" />
      <span class="pi__tag">{{ a.tagline }}</span>
      <span class="pi__go"><Icon name="arrow-up-right" /></span>
    </NuxtLink>
  </div>
</template>

<style scoped>
.pi { position: relative; border-top: 1px solid var(--line); }
.pi--dark { border-color: var(--line-d); }
.pi__row { position: relative; display: grid; grid-template-columns: 56px minmax(0, 1.25fr) 132px minmax(0, 1fr) 56px; align-items: center; gap: 20px; padding: 30px 0; border-bottom: 1px solid var(--line); transition: padding 0.5s var(--ease), color 0.4s; }
.pi--dark .pi__row { border-color: var(--line-d); }
.pi__row::before { content: ''; position: absolute; inset: 0; background: var(--grad-soft); transform: scaleY(0); transform-origin: bottom; transition: transform 0.5s var(--ease); z-index: -1; }
.pi__row:hover { padding-left: 18px; padding-right: 18px; }
.pi__row:hover::before { transform: scaleY(1); }
.pi__n { color: var(--muted); }
.pi--dark .pi__n { color: var(--muted-d); }
.pi__title { font-size: clamp(22px, 2.3vw, 36px); letter-spacing: -0.035em; line-height: 1.1; font-weight: 500; }
.pi__tag { color: var(--muted); font-size: 15px; }
.pi--dark .pi__tag { color: var(--muted-d); }
.pi__go { width: 50px; height: 50px; border-radius: 50%; border: 1px solid var(--line); display: grid; place-items: center; transition: all 0.5s var(--ease); }
.pi--dark .pi__go { border-color: var(--line-d); }
.pi__go svg { width: 18px; height: 18px; }
.pi__row:hover .pi__go { background: var(--night); color: var(--lime); border-color: transparent; transform: rotate(45deg); }
.pi--dark .pi__row:hover .pi__go { background: var(--grad); color: var(--night); }
.pi__thumb { width: 132px; height: 84px; margin: -20px 0; object-fit: cover; border-radius: 12px; opacity: 0; clip-path: inset(50% 0 50% 0 round 12px); transform: scale(1.08) rotate(-2deg); transition: clip-path 0.55s var(--ease), opacity 0.3s, transform 0.7s var(--ease); box-shadow: 0 18px 36px -16px rgba(0, 0, 0, 0.45); }
.pi__row:hover .pi__thumb, .pi__row:focus-visible .pi__thumb { opacity: 1; clip-path: inset(0 0 0 0 round 12px); transform: none; }

@media (hover: none), (max-width: 900px) {
  .pi__row { grid-template-columns: 1fr 84px; grid-template-areas: 'n thumb' 'title thumb' 'tag thumb'; gap: 4px 18px; padding: 22px 0; }
  .pi__row:hover { padding-left: 0; padding-right: 0; }
  .pi__n { grid-area: n; }
  .pi__title { grid-area: title; }
  .pi__tag { grid-area: tag; font-size: 14px; }
  .pi__go { display: none; }
  .pi__thumb { grid-area: thumb; width: 84px; height: 84px; margin: 0; opacity: 1; clip-path: none; transform: none; box-shadow: none; }
}
</style>
