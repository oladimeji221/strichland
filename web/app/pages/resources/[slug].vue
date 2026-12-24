<script setup>
const route = useRoute()
const slug = String(route.params.slug)
const site = useSite()

// Pre-rendered articles carry their body in the page payload. Articles published after the
// last build are fetched from the API in the browser.
const { data: article } = await useAsyncData(`article-${slug}`, async () => {
  if (import.meta.server) return await serverArticle(slug)
  const res = await fetch(apiUrl(`content.php?article=${encodeURIComponent(slug)}`))
  return res.ok ? await res.json() : null
})
if (!article.value) throw createError({ statusCode: 404, statusMessage: 'Article not found', fatal: true })

const a = article.value
// images in the body are stored as site-relative paths (uploads/…); point them at the site root
const base = useRuntimeConfig().app.baseURL
const html = computed(() => String(a.body || '').replace(/(<img\b[^>]*?\ssrc=")(?!https?:|\/)/gi, `$1${base}`))
const related = computed(() => {
  const list = site.value.insights.filter((x) => x.slug !== slug)
  return [...list.filter((x) => x.category === a.category), ...list.filter((x) => x.category !== a.category)].slice(0, 3)
})
const { url, abs } = usePage({
  title: `${a.title} | Strichland Law Practice`.slice(0, 90),
  description: a.excerpt,
  path: `/resources/${a.slug}`,
  image: a.image,
  imageAlt: a.title,
  type: 'article',
  crumbs: [{ name: 'Resources', path: '/resources' }, { name: a.title, path: `/resources/${a.slug}` }],
  schema: [{
    '@type': 'Article',
    headline: a.title,
    description: a.excerpt,
    datePublished: a.date,
    image: a.image ? `https://strichlandlp.com/${a.image}` : undefined,
    author: { '@type': 'Organization', name: a.author || 'Strichland Law Practice' },
    publisher: { '@id': 'https://strichlandlp.com/#firm' },
    mainEntityOfPage: `https://strichlandlp.com/resources/${a.slug}`,
  }],
})
useSeoMeta({ articlePublishedTime: a.date, articleSection: a.category })

const share = computed(() => {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(a.title)
  return [
    { name: 'LinkedIn', icon: 'linkedin', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: 'X', icon: 'x', href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { name: 'WhatsApp', icon: 'whatsapp', href: `https://wa.me/?text=${t}%20${u}` },
  ]
})
const copied = ref(false)
const copy = async () => {
  try { await navigator.clipboard.writeText(url); copied.value = true; setTimeout(() => (copied.value = false), 2000) } catch {}
}
// reading progress
const progress = ref(0)
const body = ref(null)
const onScroll = () => {
  const el = body.value
  if (!el) return
  const r = el.getBoundingClientRect()
  progress.value = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)))
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <article class="art">
    <div class="art__progress" :style="{ transform: `scaleX(${progress})` }" aria-hidden="true" />
    <header class="page-hero art__hero">
      <div class="grid-bg" aria-hidden="true" />
      <div class="wrap art__head">
        <nav class="crumbs" aria-label="Breadcrumb"><NuxtLink to="/">Home</NuxtLink><span>/</span><NuxtLink to="/resources">Resources</NuxtLink></nav>
        <p class="art__meta mono" v-reveal><span class="art__cat">{{ a.category }}</span><time :datetime="a.date">{{ formatDate(a.date) }}</time><span>{{ readingTime(a.body) }} min read</span></p>
        <h1 class="art__title" v-reveal>{{ a.title }}</h1>
        <p class="lead" v-reveal="120">{{ a.excerpt }}</p>
      </div>
    </header>

    <div class="wrap art__cover-wrap">
      <figure v-if="a.image" class="media art__cover" v-reveal:clip><img :src="asset(a.image)" :alt="a.title" /></figure>
    </div>

    <div class="wrap art__layout">
      <aside class="art__aside">
        <p class="mono">Share</p>
        <div class="art__share">
          <a v-for="s in share" :key="s.name" :href="s.href" target="_blank" rel="noopener" :aria-label="`Share on ${s.name}`"><Icon :name="s.icon" /></a>
          <button :aria-label="copied ? 'Link copied' : 'Copy link'" @click="copy"><Icon :name="copied ? 'check' : 'file'" /></button>
        </div>
        <p class="mono art__by">Written by</p>
        <p class="art__author">{{ a.author || 'Strichland Law Practice' }}</p>
      </aside>
      <div ref="body" class="prose art__body" v-html="html" />
    </div>

    <div class="wrap art__note">
      <p>This article is for general information only and does not constitute legal advice. For advice on your situation, <NuxtLink to="/contact">speak to one of our lawyers</NuxtLink>.</p>
      <ArticleComments :slug="a.slug" />
    </div>

    <section v-if="related.length" class="section paper">
      <div class="wrap">
        <p class="eyebrow">Keep reading</p>
        <div class="art__related">
          <ArticleCard v-for="r in related" :key="r.slug" :a="r" />
        </div>
      </div>
    </section>
  </article>
</template>

<style scoped>
.art__progress { position: fixed; top: 0; left: 0; right: 0; height: 3px; background: var(--grad); transform-origin: 0 50%; z-index: 950; }
.art__hero { padding-bottom: clamp(140px, 16vw, 230px); }
.art__head { position: relative; max-width: 1000px; }
.art__meta { display: flex; flex-wrap: wrap; gap: 8px 22px; color: var(--muted-d); margin-bottom: 26px; }
.art__cat { color: var(--lime); }
.art__title { font-size: clamp(36px, 5vw, 76px); line-height: 1.08; letter-spacing: -0.03em; max-width: 20ch; }
.art__hero .lead { margin-top: 28px; max-width: 60ch; }
.art__cover-wrap { margin-top: clamp(-200px, -13vw, -100px); position: relative; }
.art__cover { aspect-ratio: 16 / 8; max-height: 640px; }
.art__layout { display: grid; grid-template-columns: 200px minmax(0, 720px); gap: clamp(30px, 6vw, 110px); justify-content: center; padding-top: clamp(50px, 6vw, 90px); padding-bottom: 40px; }
.art__aside { position: sticky; top: 110px; align-self: start; }
.art__aside .mono { color: var(--muted); font-size: 11px; margin-bottom: 12px; }
.art__share { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 36px; }
.art__share a, .art__share button { width: 42px; height: 42px; border-radius: 50%; border: 1px solid var(--line); display: grid; place-items: center; transition: all 0.4s var(--ease); }
.art__share a:hover, .art__share button:hover { background: var(--night); color: var(--lime); border-color: transparent; }
.art__share svg { width: 17px; height: 17px; }
.art__author { font-weight: 500; }
.art__body :deep(h2:first-child) { margin-top: 0; }
.art__note { max-width: 1030px; }
.art__note p { margin: 20px auto 80px; padding: 20px 24px; border-radius: 14px; background: var(--ivory-2); font-size: 14.5px; color: var(--ink-2); max-width: 720px; margin-left: auto; }
.art__note a { color: var(--green); text-decoration: underline; }
.art__related { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 3vw, 44px); }
@media (max-width: 900px) {
  .art__layout { grid-template-columns: 1fr; }
  .art__aside { position: static; order: 2; }
  .art__related { grid-template-columns: 1fr; }
  .art__cover { aspect-ratio: 4 / 3; }
}
</style>
