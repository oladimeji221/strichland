<script setup>
defineProps({ a: { type: Object, required: true }, big: Boolean })
</script>

<template>
  <NuxtLink :to="`/resources/${a.slug}`" class="ac" :class="{ 'ac--big': big }">
    <div class="ac__media media">
      <img v-if="a.image" :src="asset(a.image)" :alt="''" loading="lazy" />
    </div>
    <div class="ac__body">
      <p class="ac__meta mono"><span class="ac__cat">{{ a.category }}</span><span>{{ formatDate(a.date) }}</span></p>
      <h3 class="ac__title">{{ a.title }}</h3>
      <p v-if="big" class="ac__ex">{{ a.excerpt }}</p>
      <span class="link-arrow">Read article <Icon name="arrow" /></span>
    </div>
  </NuxtLink>
</template>

<style scoped>
.ac { display: flex; flex-direction: column; gap: 22px; }
.ac__media { aspect-ratio: 4 / 3; }
.ac__media img { transition: transform 1.2s var(--ease); }
.ac:hover .ac__media img { transform: scale(1.05); }
.ac--big .ac__media { aspect-ratio: 16 / 10; }
.ac__meta { display: flex; gap: 16px; align-items: center; color: var(--muted); margin: 0 0 12px; font-size: 11px; }
.ac__cat { color: var(--green); }
.ac__cat::before { content: '§ '; color: var(--lime); }
.ac__title { font-size: clamp(20px, 1.7vw, 26px); margin-bottom: 16px; transition: color 0.3s; }
.ac--big .ac__title { font-size: clamp(26px, 2.6vw, 40px); }
.ac:hover .ac__title { color: var(--green); }
.ac__ex { color: var(--ink-2); max-width: 56ch; }
.ac .link-arrow { font-size: 14px; }
</style>
