// Server side: v-reveal only adds the starting classes; the client plugin animates them in.
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', {
    getSSRProps(binding) {
      return {
        class: `rv rv--${binding.arg || 'up'}`,
        style: binding.value ? `--rv-delay:${binding.value}ms` : undefined,
        // the client adds these same classes in the directive, not the template
        'data-allow-mismatch': 'class,style',
      }
    },
  })
})
