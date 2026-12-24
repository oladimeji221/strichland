// Strichland Law Practice — Nuxt, generated as static files for cPanel.
// Content that staff edit (team, contact, stats, open roles, articles) comes from the
// PHP API in api/ (copied into the build; dashboard at /admin). At build time it is read from
// CONTENT_URL (the live site's API) when set, otherwise from seed/content.json.
import site from './site.config.js'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  ssr: true,
  css: ['~/assets/css/main.css'],

  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      htmlAttrs: { lang: 'en' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      titleTemplate: '%s',
      meta: [
        { name: 'theme-color', content: site.themeColor },
        { name: 'format-detection', content: 'telephone=yes' },
        { name: 'author', content: site.name },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:ital,wght@0,300..800;1,400..600&family=JetBrains+Mono:wght@400;500&family=Jost:wght@300..500&display=swap',
        },
      ],
    },
  },

  runtimeConfig: {
    contentUrl: process.env.CONTENT_URL || '',
    public: { siteUrl: site.siteUrl },
  },

  routeRules: {
    '/admin': { ssr: false, robots: false },
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      autoSubfolderIndex: false, // about.html, not about/index.html (see public/.htaccess)
      routes: ['/', '/privacy-policy', '/admin', '/200.html', '/404.html'],
      ignore: ['/api', '/uploads'],
    },
    // `npm run dev`: the PHP API runs on :8787 (see scripts/dev.mjs)
    devProxy: {
      '/api': { target: 'http://127.0.0.1:8787/api', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:8787/uploads', changeOrigin: true },
    },
  },

  vite: {
    build: { assetsInlineLimit: 2048 },
  },
})
