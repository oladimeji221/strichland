<script setup>
// A statement whose words light up one by one as it scrolls through the viewport.
import { useScrollProgress } from '~/composables/scroll'
const props = defineProps({ text: { type: String, required: true }, highlight: { type: Array, default: () => [] } })
const el = ref(null)
const progress = useScrollProgress(el, 'through')
const words = computed(() => props.text.split(' '))
const lit = computed(() => Math.round(Math.min(1, Math.max(0, (progress.value - 0.18) / 0.42)) * words.value.length))
const isKey = (w) => props.highlight.some((h) => w.toLowerCase().replace(/[^a-z-]/g, '').startsWith(h))
</script>

<template>
  <p ref="el" class="sw">
    <template v-for="(w, i) in words" :key="i"><span class="sw__w" :class="{ 'is-lit': i < lit, 'is-key': isKey(w) }">{{ w }}</span>{{ ' ' }}</template>
  </p>
</template>

<style scoped>
.sw { font-size: clamp(28px, 3.6vw, 56px); line-height: 1.18; letter-spacing: -0.035em; font-weight: 500; margin: 0; max-width: 24ch; }
.sw__w { color: rgba(11, 20, 17, 0.14); transition: color 0.4s; }
.sw__w.is-lit { color: var(--ink); }
.sw__w.is-key { font-family: var(--f-serif); font-style: italic; font-weight: 400; letter-spacing: -0.01em; }
.sw__w.is-key.is-lit { background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
</style>
