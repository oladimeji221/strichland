import { ref, onMounted, onBeforeUnmount } from 'vue'

// Progress (0 → 1) of an element travelling through the viewport.
// mode 'through': 0 when its top hits the bottom of the viewport, 1 when its bottom leaves the top.
// mode 'sticky' : 0 when its top hits the top of the viewport, 1 when its bottom hits the bottom.
export function useScrollProgress(elRef, mode = 'through') {
  const progress = ref(0)
  let raf = 0

  const measure = () => {
    raf = 0
    const el = elRef.value
    if (!el) return
    const r = el.getBoundingClientRect()
    const vh = window.innerHeight
    let p
    if (mode === 'sticky') p = -r.top / Math.max(1, r.height - vh)
    else p = (vh - r.top) / (vh + r.height)
    progress.value = Math.min(1, Math.max(0, p))
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure) }

  onMounted(() => {
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    cancelAnimationFrame(raf)
  })
  return progress
}
