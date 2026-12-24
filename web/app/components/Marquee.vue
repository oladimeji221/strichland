<script setup>
defineProps({ items: { type: Array, required: true }, speed: { type: Number, default: 46 } })
</script>

<template>
  <div class="mq" aria-hidden="true">
    <div class="mq__track" :style="{ animationDuration: `${speed}s` }">
      <template v-for="n in 2" :key="n">
        <span v-for="(it, i) in items" :key="`${n}-${i}`" class="mq__item" :class="{ 'mq__item--alt': i % 2 }">{{ it }}<i>§</i></span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.mq { overflow: hidden; padding: 30px 0; border-block: 1px solid var(--line); background: var(--ivory); mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
.mq__track { display: flex; width: max-content; animation: mq linear infinite; }
.mq:hover .mq__track { animation-play-state: paused; }
.mq__item { display: inline-flex; align-items: center; gap: 0.6em; padding-right: 0.6em; font-size: clamp(30px, 4.2vw, 64px); letter-spacing: -0.03em; font-weight: 500; white-space: nowrap; color: var(--ink); }
.mq__item--alt { font-family: var(--f-serif); font-style: italic; font-weight: 400; letter-spacing: -0.01em; color: transparent; -webkit-text-stroke: 1px var(--green); }
.mq__item i { font-family: var(--f-serif); font-style: italic; font-size: 0.55em; color: var(--lime); -webkit-text-stroke: 0; }
@keyframes mq { to { transform: translateX(-50%); } }
</style>
