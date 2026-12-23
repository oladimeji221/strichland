<script setup>
// Practice areas as an index. On desktop a photo follows the cursor over the hovered row.
import { practiceAreas } from '~/content/firm'
import { practiceImages } from '~/content/images'

defineProps({ dark: Boolean })
const list = ref(null)
const active = ref(-1)
const pos = reactive({ x: 0, y: 0 })
let raf = 0, tx = 0, ty = 0
const onMove = (e) => {
  const r = list.value.getBoundingClientRect()
  tx = e.clientX - r.left
  ty = e.clientY - r.top
  if (!raf) raf = requestAnimationFrame(follow)
}
const follow = () => {
  pos.x += (tx - pos.x) * 0.16
  pos.y += (ty - pos.y) * 0.16
  raf = Math.abs(tx - pos.x) + Math.abs(ty - pos.y) > 0.5 ? requestAnimationFrame(follow) : 0
}
onBeforeUnmount(() => cancelAnimationFrame(raf))
const pad = (n) => String(n).padStart(2, '0')
</script>

<template>
  <div ref="list" class="pi" :class="{ 'pi--dark': dark }" @pointermove="onMove" @pointerleave="active = -1">
    <NuxtLink
      v-for="(a, i) in practiceAreas"
      :key="a.slug"
      v-reveal="i * 40"
      :to="`/practice-areas/${a.slug}`"
      class="pi__row"
      @pointerenter="active = i"
    >
      <span class="pi__n mono">{{ pad(i + 1) }}</span>
      <span class="pi__title">{{ a.title }}</span>
      <span class="pi__tag">{{ a.tagline }}</span>
      <span class="pi__go"><Icon name="arrow-up-right" /></span>
      <img class="pi__thumb" :src="practiceImages[a.slug]" alt="" loading="lazy" width="120" height="90" />
    </NuxtLink>
    <div class="pi__float" :class="{ 'is-on': active > -1 }" :style="{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }" aria-hidden="true">
      <div class="pi__frame">
        <img v-for="(a, i) in practiceAreas" :key="a.slug" :src="practiceImages[a.slug]" alt="" loading="lazy" :class="{ 'is-on': active === i }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pi { position: relative; border-top: 1px solid var(--line); }
.pi--dark { border-color: var(--line-d); }
.pi__row { position: relative; display: grid; grid-template-columns: 70px 1.3fr 1fr 56px; align-items: center; gap: 20px; padding: 30px 0; border-bottom: 1px solid var(--line); transition: padding 0.5s var(--ease), color 0.4s; }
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
.pi__thumb { display: none; }

.pi__float { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 5; }
.pi__frame { width: 300px; height: 220px; margin: -110px 0 0 -150px; border-radius: 16px; overflow: hidden; position: relative; transform: scale(0.4) rotate(-6deg); opacity: 0; transition: transform 0.6s var(--ease), opacity 0.4s; box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.45); }
.pi__float.is-on .pi__frame { transform: none; opacity: 1; }
.pi__frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transform: scale(1.15); transition: opacity 0.4s, transform 0.8s var(--ease); }
.pi__frame img.is-on { opacity: 1; transform: none; }

@media (hover: none), (max-width: 900px) {
  .pi__float { display: none; }
  .pi__row { grid-template-columns: 1fr 84px; grid-template-areas: 'n thumb' 'title thumb' 'tag thumb'; gap: 4px 18px; padding: 22px 0; }
  .pi__row:hover { padding-left: 0; padding-right: 0; }
  .pi__n { grid-area: n; }
  .pi__title { grid-area: title; }
  .pi__tag { grid-area: tag; font-size: 14px; }
  .pi__go { display: none; }
  .pi__thumb { display: block; grid-area: thumb; width: 84px; height: 84px; object-fit: cover; border-radius: 12px; }
}
</style>
