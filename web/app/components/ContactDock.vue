<script setup>
// WhatsApp and call buttons within reach on every page (bottom-right).
const { contact, whatsapp } = useContact()
const shown = ref(false)
const onScroll = () => { shown.value = window.scrollY > 400 }
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div class="dock" :class="{ 'is-shown': shown }">
    <a v-if="contact.phoneLink" :href="`tel:${contact.phoneLink}`" class="dock__btn dock__btn--call" :aria-label="`Call ${contact.phone}`"><Icon name="phone" /></a>
    <a v-if="contact.whatsapp" :href="whatsapp()" target="_blank" rel="noopener" class="dock__btn dock__btn--wa" aria-label="Chat on WhatsApp"><Icon name="whatsapp" /><span>Chat with us</span></a>
  </div>
</template>

<style scoped>
.dock { position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom)); z-index: 800; display: flex; gap: 10px; align-items: center; transform: translateY(140%); transition: transform 0.6s var(--ease); }
.dock.is-shown { transform: none; }
.dock__btn { height: 54px; min-width: 54px; border-radius: 100px; display: inline-flex; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 14px 40px -12px rgba(0, 0, 0, 0.45); transition: transform 0.4s var(--ease); }
.dock__btn:hover { transform: translateY(-3px); }
.dock__btn svg { width: 22px; height: 22px; }
.dock__btn--call { background: var(--night); color: var(--lime); border: 1px solid rgba(168, 208, 62, 0.3); }
.dock__btn--wa { background: #25d366; color: #05210f; padding: 0 20px 0 16px; font-weight: 600; font-size: 14.5px; }
@media (max-width: 560px) { .dock__btn--wa span { display: none; } .dock__btn--wa { padding: 0; width: 54px; } }
</style>
