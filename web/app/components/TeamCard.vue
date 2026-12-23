<script setup>
defineProps({ m: { type: Object, required: true }, lead: Boolean })
defineEmits(['open'])
</script>

<template>
  <button type="button" class="tc" :class="{ 'tc--lead': lead }" :aria-label="`${m.name}, ${m.role} — read profile`" @click="$emit('open', m)">
    <div class="tc__media">
      <img v-if="m.photo" :src="asset(m.photo)" :alt="m.name" loading="lazy" width="720" height="826" />
      <div class="tc__focus" v-if="m.focus && m.focus.length">
        <span v-for="f in m.focus.slice(0, 4)" :key="f">{{ f }}</span>
      </div>
      <span class="tc__plus"><Icon name="plus" /></span>
    </div>
    <p class="tc__name">{{ m.name }}</p>
    <p class="tc__role mono">{{ m.role }}</p>
  </button>
</template>

<style scoped>
.tc { display: block; width: 100%; text-align: left; }
.tc__media { position: relative; aspect-ratio: 5 / 6; border-radius: var(--radius); overflow: hidden; background: var(--ivory-2); margin-bottom: 18px; }
.tc__media img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; filter: grayscale(0.25) contrast(1.02); transition: transform 1.1s var(--ease), filter 0.8s; }
.tc:hover .tc__media img { transform: scale(1.05); filter: none; }
.tc__media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 45%, rgba(6, 17, 14, 0.85)); opacity: 0; transition: opacity 0.5s; }
.tc:hover .tc__media::after, .tc:focus-visible .tc__media::after { opacity: 1; }
.tc__focus { position: absolute; z-index: 1; left: 16px; right: 16px; bottom: 16px; display: flex; flex-wrap: wrap; gap: 6px; opacity: 0; transform: translateY(12px); transition: all 0.5s var(--ease); }
.tc:hover .tc__focus, .tc:focus-visible .tc__focus { opacity: 1; transform: none; }
.tc__focus span { font-size: 11.5px; padding: 5px 10px; border-radius: 100px; background: rgba(255, 255, 255, 0.14); color: #fff; backdrop-filter: blur(6px); }
.tc__plus { position: absolute; z-index: 1; top: 14px; right: 14px; width: 40px; height: 40px; border-radius: 50%; background: rgba(6, 17, 14, 0.55); color: #fff; display: grid; place-items: center; backdrop-filter: blur(6px); transition: all 0.5s var(--ease); }
.tc:hover .tc__plus { background: var(--grad); color: var(--night); transform: rotate(90deg); }
.tc__plus svg { width: 18px; height: 18px; }
.tc__name { font-size: 21px; letter-spacing: -0.025em; font-weight: 500; margin: 0 0 4px; line-height: 1.2; }
.tc--lead .tc__name { font-size: clamp(24px, 2.2vw, 32px); }
.tc__role { margin: 0; color: var(--green); font-size: 11px; }
.dark .tc__role { color: var(--lime); }
</style>
