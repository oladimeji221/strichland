// Page <head>: title, description, canonical, Open Graph/Twitter and JSON-LD (law firm + breadcrumbs).
import site from '../../site.config.js'

export { site }

const abs = (path) => site.siteUrl.replace(/\/$/, '') + path

export function organization() {
  return {
    '@type': 'LegalService',
    '@id': `${abs('/')}#firm`,
    name: site.name,
    alternateName: site.shortName,
    description: site.description,
    slogan: site.tagline,
    url: abs('/'),
    logo: abs('/logo.png'),
    image: abs(site.ogImage),
    telephone: site.phoneE164,
    email: site.email,
    priceRange: '₦₦₦',
    address: { '@type': 'PostalAddress', ...site.address },
    geo: site.geo ? { '@type': 'GeoCoordinates', ...site.geo } : undefined,
    areaServed: [{ '@type': 'City', name: 'Lagos' }, { '@type': 'Country', name: 'Nigeria' }],
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' }],
    knowsAbout: site.services,
    sameAs: site.sameAs,
  }
}

/**
 * usePage({ title, description, path, image, crumbs: [{ name, path }], type, schema: [] })
 * title is used as-is (write the full title, ~50–60 characters, including "Lagos"/"law firm" where natural).
 */
export function usePage(opts) {
  const path = opts.path || useRoute().path
  const url = abs(path === '/' ? '/' : path.replace(/\/$/, ''))
  const image = opts.image ? (/^https?:/.test(opts.image) ? opts.image : abs('/' + opts.image.replace(/^\//, ''))) : abs(site.ogImage)

  useSeoMeta({
    title: opts.title,
    description: opts.description,
    ogTitle: opts.title,
    ogDescription: opts.description,
    ogType: opts.type || 'website',
    ogUrl: url,
    ogImage: image,
    ogImageAlt: opts.imageAlt || site.ogImageAlt,
    ogSiteName: site.name,
    ogLocale: site.locale,
    twitterCard: 'summary_large_image',
    twitterTitle: opts.title,
    twitterDescription: opts.description,
    twitterImage: image,
    robots: opts.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
  })

  const graph = [organization(), { '@type': 'WebSite', '@id': `${abs('/')}#website`, url: abs('/'), name: site.name, publisher: { '@id': `${abs('/')}#firm` } }]
  if (opts.crumbs && opts.crumbs.length) {
    const items = [{ name: 'Home', path: '/' }, ...opts.crumbs]
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
    })
  }
  if (opts.schema) graph.push(...opts.schema)

  useHead({
    link: opts.noindex ? [] : [{ rel: 'canonical', href: url }],
    script: [{ type: 'application/ld+json', key: 'ld', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, (k, v) => (v === undefined ? undefined : v)) }],
  })
  return { url, abs }
}
