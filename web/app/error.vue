<script setup>
const props = defineProps({ error: Object })
const is404 = computed(() => props.error?.statusCode === 404)
useHead({ title: is404.value ? 'Page not found | Strichland Law Practice' : 'Something went wrong | Strichland Law Practice', meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <NuxtLayout>
    <section class="page-hero nf">
      <div class="grid-bg" aria-hidden="true" />
      <div class="wrap nf__in">
        <p class="nf__code serif grad-text">{{ is404 ? '404' : error?.statusCode || 'Error' }}</p>
        <h1>{{ is404 ? 'This page is out of order.' : 'Something went wrong.' }}</h1>
        <p class="lead">{{ is404 ? 'The page you were looking for has moved or no longer exists.' : 'Please try again in a moment.' }}</p>
        <div class="nf__links">
          <button class="btn btn--grad" @click="clearError({ redirect: '/' })">Back to home <Icon name="arrow" /></button>
          <NuxtLink to="/practice-areas" class="btn btn--ghost on-dark" @click="clearError()">Practice areas</NuxtLink>
          <NuxtLink to="/contact" class="btn btn--ghost on-dark" @click="clearError()">Contact us</NuxtLink>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.nf { min-height: 100svh; display: flex; align-items: center; }
.nf__in { position: relative; }
.nf__code { font-size: clamp(120px, 20vw, 300px); line-height: 0.8; margin: 0 0 20px; display: inline-block; }
.nf h1 { font-size: clamp(36px, 5vw, 72px); max-width: none; }
.nf__links { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 40px; }
</style>
