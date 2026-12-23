// v-reveal  |  v-reveal="120" (delay in ms)  |  v-reveal:clip  |  v-reveal:fade
let io
const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function observer() {
  if (io) return io
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      })
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
  )
  return io
}

const reveal = {
  mounted(el, binding) {
    el.classList.add('rv', `rv--${binding.arg || 'up'}`)
    if (binding.value) el.style.setProperty('--rv-delay', `${binding.value}ms`)
    if (reduce) return el.classList.add('is-in')
    observer().observe(el)
  },
  unmounted(el) {
    io && io.unobserve(el)
  },
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', reveal)
})
