<script setup>
// Full profile in a side panel. v-model holds the member being shown (or null).
const model = defineModel({ type: Object, default: null })
const panel = ref(null)
let lastFocus = null

const close = () => { model.value = null }
const onKey = (e) => { if (e.key === 'Escape') close() }
watch(model, async (m) => {
  if (!import.meta.client) return
  document.body.classList.toggle('is-locked', !!m)
  if (m) {
    lastFocus = document.activeElement
    window.addEventListener('keydown', onKey)
    await nextTick()
    panel.value?.focus()
  } else {
    window.removeEventListener('keydown', onKey)
    lastFocus?.focus?.()
  }
})
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); document.body.classList.remove('is-locked') })
const paragraphs = computed(() => (model.value?.bio || '').split(/\n{2,}/).filter(Boolean))
</script>

<template>
  <Teleport to="body">
    <Transition name="td">
      <div v-if="model" class="td" @click.self="close">
        <aside ref="panel" class="td__panel" role="dialog" aria-modal="true" :aria-label="`${model.name} — profile`" tabindex="-1">
          <button class="td__close" aria-label="Close profile" @click="close"><Icon name="close" /></button>
          <div class="td__head">
            <div class="td__photo"><img v-if="model.photo" :src="asset(model.photo)" :alt="model.name" /></div>
            <div>
              <p class="mono td__role">{{ model.role }}</p>
              <h2 class="td__name">{{ model.name }}</h2>
              <div class="td__links">
                <a v-if="model.linkedin" :href="model.linkedin" target="_blank" rel="noopener" class="chip"><Icon name="linkedin" /> LinkedIn</a>
                <a v-if="model.email" :href="`mailto:${model.email}`" class="chip"><Icon name="mail" /> Email</a>
              </div>
            </div>
          </div>
          <div v-if="model.focus && model.focus.length" class="td__focus">
            <p class="mono">Focus areas</p>
            <ul><li v-for="f in model.focus" :key="f">{{ f }}</li></ul>
          </div>
          <div class="td__bio prose">
            <p v-for="(p, i) in paragraphs" :key="i">{{ p }}</p>
          </div>
          <NuxtLink to="/contact" class="btn btn--grad td__cta" @click="close">Book a consultation <Icon name="arrow" /></NuxtLink>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.td { position: fixed; inset: 0; z-index: 9200; background: rgba(6, 17, 14, 0.55); backdrop-filter: blur(6px); display: flex; justify-content: flex-end; }
.td__panel { position: relative; width: min(640px, 100%); height: 100%; overflow-y: auto; background: var(--white); padding: clamp(28px, 4vw, 56px); outline: none; }
.td__close { position: absolute; top: 20px; right: 20px; width: 46px; height: 46px; border-radius: 50%; border: 1px solid var(--line); display: grid; place-items: center; transition: all 0.4s var(--ease); }
.td__close:hover { background: var(--night); color: #fff; transform: rotate(90deg); }
.td__close svg { width: 18px; height: 18px; }
.td__head { display: grid; grid-template-columns: 150px 1fr; gap: 26px; align-items: end; margin: 20px 0 34px; }
.td__photo { aspect-ratio: 5 / 6; border-radius: 14px; overflow: hidden; background: var(--ivory-2); }
.td__photo img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; }
.td__role { color: var(--green); margin: 0 0 8px; }
.td__name { font-size: clamp(28px, 3vw, 40px); margin-bottom: 16px; }
.td__links { display: flex; gap: 8px; flex-wrap: wrap; }
.td__links .chip { text-transform: none; letter-spacing: 0; font-family: var(--f-sans); font-size: 13px; }
.td__links svg { width: 14px; height: 14px; }
.td__focus { padding: 20px 0; border-block: 1px solid var(--line); margin-bottom: 28px; }
.td__focus .mono { color: var(--muted); margin: 0 0 10px; }
.td__focus ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.td__focus li { font-size: 13.5px; padding: 6px 12px; border-radius: 100px; background: var(--grad-soft); }
.td__bio { font-size: 16.5px; }
.td__cta { margin-top: 34px; }
.td-enter-active, .td-leave-active { transition: opacity 0.5s var(--ease); }
.td-enter-active .td__panel, .td-leave-active .td__panel { transition: transform 0.6s var(--ease-in-out); }
.td-enter-from, .td-leave-to { opacity: 0; }
.td-enter-from .td__panel, .td-leave-to .td__panel { transform: translateX(100%); }
@media (max-width: 520px) { .td__head { grid-template-columns: 1fr; } .td__photo { width: 140px; } }
</style>
