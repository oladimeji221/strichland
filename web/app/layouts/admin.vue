<script setup>
import '~/assets/css/admin.css'
const { state } = useAdmin()
useHead({ bodyAttrs: { class: 'adm-body' } })
</script>

<template>
  <div class="admin-root">
    <slot />
    <Transition name="toast">
      <div v-if="state.toast" :key="state.toast.id" class="adm-toast" :class="`adm-toast--${state.toast.type}`" role="status" aria-live="polite">
        <Icon :name="state.toast.type === 'error' ? 'close' : 'check'" />{{ state.toast.text }}
      </div>
    </Transition>
  </div>
</template>
