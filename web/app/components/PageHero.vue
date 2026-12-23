<script setup>
// Dark title band at the top of inner pages. Pass crumbs as [{ name, path }].
defineProps({
  eyebrow: String,
  crumbs: { type: Array, default: () => [] },
  lead: String,
})
</script>

<template>
  <section class="page-hero">
    <div class="grid-bg" aria-hidden="true" />
    <div class="ph__glow" aria-hidden="true" />
    <div class="ph__mark" aria-hidden="true"><LogoMark mono="rgba(168,208,62,.06)" /></div>
    <div class="wrap">
      <nav v-if="crumbs.length" class="crumbs" aria-label="Breadcrumb">
        <NuxtLink to="/">Home</NuxtLink>
        <template v-for="c in crumbs" :key="c.path"><span>/</span><NuxtLink v-if="c.path" :to="c.path">{{ c.name }}</NuxtLink><span v-else>{{ c.name }}</span></template>
      </nav>
      <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
      <h1 v-reveal class="lines"><slot /></h1>
      <p v-if="lead" v-reveal="150" class="lead">{{ lead }}</p>
      <slot name="after" />
    </div>
  </section>
</template>

<style scoped>
.ph__glow { position: absolute; right: -10%; top: -30%; width: 70vw; height: 70vw; background: radial-gradient(closest-side, rgba(31, 157, 120, 0.18), transparent); pointer-events: none; }
.ph__mark { position: absolute; right: -4vw; bottom: -12vw; width: min(42vw, 560px); pointer-events: none; transform: rotate(-12deg); }
.page-hero .wrap { position: relative; }
</style>
