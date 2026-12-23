<script setup>
const props = defineProps({ value: { type: Number, required: true }, suffix: String, label: String })
const el = ref(null)
const shown = ref(0)
onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) return (shown.value = props.value)
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    io.disconnect()
    const t0 = performance.now(), dur = 1800
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur)
      shown.value = Math.round(props.value * (1 - Math.pow(1 - p, 4)))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, { threshold: 0.4 })
  io.observe(el.value)
})
</script>

<template>
  <div ref="el" class="stat">
    <p class="stat__num"><span class="sr-only">{{ value }}{{ suffix }}</span><span aria-hidden="true">{{ shown }}<em>{{ suffix }}</em></span></p>
    <p class="stat__label">{{ label }}</p>
  </div>
</template>

<style scoped>
.stat__num { font-size: clamp(56px, 6.6vw, 104px); line-height: 1; letter-spacing: -0.06em; font-weight: 500; margin: 0 0 14px; font-variant-numeric: tabular-nums; }
.stat__num em { font-family: var(--f-serif); font-style: italic; font-weight: 400; background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent; margin-left: 0.04em; }
.stat__label { margin: 0; color: var(--muted-d); font-size: 15px; max-width: 20ch; }
</style>
