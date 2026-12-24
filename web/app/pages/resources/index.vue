<script setup>
usePage({
  title: 'Legal Insights & Resources | Strichland Law Practice',
  description: 'Legal analysis, regulatory roundups, case reviews and firm news from the lawyers at Strichland Law Practice, Lagos.',
  path: '/resources',
  crumbs: [{ name: 'Resources', path: '/resources' }],
})

const site = useSite()
const route = useRoute()
const router = useRouter()
const q = ref(String(route.query.q || ''))
const cat = ref(String(route.query.category || 'All'))
const shown = ref(9)

const categories = computed(() => ['All', ...new Set(site.value.insights.map((a) => a.category).filter(Boolean))])
const norm = (s) => String(s || '').toLowerCase()
const results = computed(() => {
  const words = norm(q.value).split(/\s+/).filter(Boolean)
  return site.value.insights.filter((a) => {
    if (cat.value !== 'All' && a.category !== cat.value) return false
    const hay = norm(`${a.title} ${a.excerpt} ${a.category}`)
    return words.every((w) => hay.includes(w))
  })
})
const filtering = computed(() => q.value || cat.value !== 'All')
const featured = computed(() => (filtering.value ? null : results.value[0]))
const rest = computed(() => (featured.value ? results.value.slice(1) : results.value).slice(0, shown.value))
const remaining = computed(() => (featured.value ? results.value.length - 1 : results.value.length) - shown.value)

watch([q, cat], () => {
  shown.value = 9
  router.replace({ query: { ...(q.value ? { q: q.value } : {}), ...(cat.value !== 'All' ? { category: cat.value } : {}) } })
})
</script>

<template>
  <div>
    <PageHero eyebrow="Resources" :crumbs="[{ name: 'Resources' }]" lead="Our lawyers share analysis, legal opinions and case reviews to enrich public knowledge and increase legal awareness.">
      <span class="ln"><span>Insight from</span></span><span class="ln"><span><em>our lawyers.</em></span></span>
    </PageHero>

    <section class="section res">
      <LawArt name="books" class="la-r la-b" />
      <div class="wrap">
        <div class="res__bar">
          <label class="res__search">
            <Icon name="search" />
            <span class="sr-only">Search articles</span>
            <input v-model.trim="q" type="search" placeholder="Search articles…" />
          </label>
          <div class="res__cats" role="group" aria-label="Filter by category">
            <button v-for="c in categories" :key="c" class="res__cat" :class="{ 'is-on': cat === c }" :aria-pressed="cat === c" @click="cat = c">{{ c }}</button>
          </div>
        </div>

        <ArticleCard v-if="featured" :a="featured" big class="res__featured" />

        <p v-if="filtering" class="res__count mono" role="status">{{ results.length }} {{ results.length === 1 ? 'article' : 'articles' }}</p>
        <div v-if="rest.length" class="res__grid">
          <ArticleCard v-for="a in rest" :key="a.slug" :a="a" />
        </div>
        <div v-else-if="!featured" class="res__empty">
          <p>No articles match “{{ q }}”.</p>
          <button class="link-arrow" @click="q = ''; cat = 'All'">Clear search <Icon name="arrow" /></button>
        </div>
        <div v-if="remaining > 0" class="res__more">
          <button class="btn btn--ghost" @click="shown += 9">Load more articles</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.res__bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 56px; padding-bottom: 28px; border-bottom: 1px solid var(--line); }
.res__search { display: flex; align-items: center; gap: 12px; padding: 0 20px; height: 54px; border-radius: 100px; background: var(--white); border: 1px solid var(--line); min-width: min(360px, 100%); flex: 0 1 380px; }
.res__search:focus-within { border-color: var(--green); }
.res__search svg { width: 18px; height: 18px; color: var(--muted); }
.res__search input { border: 0; outline: 0; background: none; flex: 1; font-size: 16px; min-width: 0; }
.res__cats { display: flex; flex-wrap: wrap; gap: 8px; }
.res__cat { padding: 10px 18px; border-radius: 100px; border: 1px solid var(--line); font-size: 14px; transition: all 0.3s; }
.res__cat:hover { border-color: var(--green); }
.res__cat.is-on { background: var(--night); color: #fff; border-color: transparent; }
.res__featured { margin-bottom: clamp(56px, 6vw, 90px); }
.res__featured :deep(.ac) { display: grid; }
.res__count { color: var(--muted); margin-bottom: 30px; }
.res__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 56px clamp(24px, 3vw, 44px); }
.res__empty { padding: 60px 0; font-size: 20px; }
.res__more { display: flex; justify-content: center; margin-top: 60px; }
@media (min-width: 1001px) {
  .res__featured { display: grid; grid-template-columns: 1.3fr 1fr; gap: 50px; align-items: center; }
}
@media (max-width: 1000px) { .res__grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 640px) { .res__grid { grid-template-columns: 1fr; } }
</style>
