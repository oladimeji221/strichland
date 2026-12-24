// Runs after `nuxt generate`. Turns .output/public into the folder you upload to public_html:
//  1. copies the PHP API (api/) into it, with the SPA shell as api/_template.html for share.php,
//     the starting content as api/_seed.json and the list of pre-rendered pages as api/_pages.json
//     (used by api/sitemap.php);
//  2. writes robots.txt;
//  3. for sub-folder builds (e.g. XAMPP), adds RewriteBase and fixes the 404 path in .htaccess;
//  4. with UNDER_CONSTRUCTION=1, serves a holding page (scripts/under-construction.html) on every
//     public URL. The dashboard (/admin) and API keep working on cPanel. Unset it to go live.
import { cpSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync, copyFileSync } from 'node:fs'
import { resolve, dirname, relative, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import site from '../site.config.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// .output/public normally; dist/ when a host preset (e.g. netlify-static) was used
const out = [resolve(root, '.output/public'), resolve(root, 'dist')].find((d) => existsSync(resolve(d, 'index.html'))) || resolve(root, '.output/public')
const base = (process.env.NUXT_APP_BASE_URL || '/').replace(/\/?$/, '/')
const fail = (msg) => { console.error(`post-generate: ${msg}`); process.exit(1) }

if (!existsSync(resolve(out, 'index.html'))) fail('.output/public/index.html not found. Run `nuxt generate` first.')
const shell = ['200.html', 'index.html'].map((f) => resolve(out, f)).find(existsSync)

// 1. API
cpSync(resolve(root, 'api'), resolve(out, 'api'), { recursive: true })
copyFileSync(shell, resolve(out, 'api/_template.html'))
copyFileSync(resolve(root, 'seed/content.json'), resolve(out, 'api/_seed.json'))
copyFileSync(resolve(root, 'seed/comments.json'), resolve(out, 'api/_seed-comments.json'))

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f)
  return statSync(p).isDirectory() ? (['api', '_nuxt', 'media', '_payload'].includes(f) ? [] : walk(p)) : [p]
})
const pages = walk(out)
  .filter((f) => f.endsWith('.html'))
  .map((f) => '/' + relative(out, f).replace(/\\/g, '/').replace(/\.html$/, ''))
  .map((p) => (p === '/index' ? '/' : p.replace(/\/index$/, '')))
  .filter((p) => !['/200', '/404', '/admin'].includes(p))
  .sort()
writeFileSync(resolve(out, 'api/_pages.json'), JSON.stringify({ date: new Date().toISOString().slice(0, 10), pages }))

// 2. robots.txt
writeFileSync(resolve(out, 'robots.txt'), [
  'User-agent: *',
  'Allow: /',
  `Disallow: ${base}admin`,
  `Disallow: ${base}api/`,
  '',
  `Sitemap: ${site.siteUrl.replace(/\/$/, '')}${base}sitemap.xml`,
  '',
].join('\n'))

// 3. sub-folder builds
const ht = resolve(out, '.htaccess')
if (!existsSync(ht)) fail('.htaccess missing from the build (public/.htaccess).')
if (base !== '/') {
  writeFileSync(ht, readFileSync(ht, 'utf8')
    .replace('RewriteBase /', `RewriteBase ${base}`)
    .replace('ErrorDocument 404 /404.html', `ErrorDocument 404 ${base}404.html`))
}

// 4. under construction
const construction = /^(1|true|yes|on)$/i.test(process.env.UNDER_CONSTRUCTION || '')
if (construction) {
  const content = JSON.parse(readFileSync(resolve(root, 'seed/content.json'), 'utf8'))
  const c = content.contact || {}
  const office = (c.offices || [])[0] || {}
  const esc = (v) => String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const wa = c.whatsapp
    ? `<a class="btn btn--ghost" href="https://wa.me/${esc(c.whatsapp)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>WhatsApp us</a>`
    : ''
  const page = readFileSync(resolve(root, 'scripts/under-construction.html'), 'utf8')
    .replaceAll('{{BASE}}', base)
    .replaceAll('{{PHONE}}', esc(c.phone))
    .replaceAll('{{PHONE_LINK}}', esc(c.phoneLink || String(c.phone || '').replace(/[^+\d]/g, '')))
    .replaceAll('{{EMAIL}}', esc(c.email))
    .replaceAll('{{ADDRESS}}', esc(office.address))
    .replaceAll('{{ADDRESS_Q}}', encodeURIComponent(office.address || 'Strichland Law Practice Ikeja GRA Lagos'))
    .replaceAll('{{HOURS}}', esc(c.hours))
    .replaceAll('{{YEAR}}', String(new Date().getFullYear()))
    .replace('{{WHATSAPP_BUTTON}}', wa)
  writeFileSync(resolve(out, 'under-construction.html'), page)

  // Netlify: rewrite every address to the holding page (icons still load)
  writeFileSync(resolve(out, '_redirects'), [
    '/favicon.svg  /favicon.svg  200',
    '/favicon.ico  /favicon.ico  200',
    '/*  /under-construction.html  200!',
    '',
  ].join('\n'))

  // Apache (cPanel): same, but leave the dashboard, API, uploads and assets reachable
  writeFileSync(ht, readFileSync(ht, 'utf8').replace(/(RewriteBase [^\n]*\n)/, `$1
  # UNDER CONSTRUCTION (build flag): every public page shows under-construction.html
  RewriteCond %{REQUEST_URI} !under-construction\\.html$
  RewriteCond %{REQUEST_URI} !/(api|admin|uploads|_nuxt|media)(/|\\.html|$)
  RewriteCond %{REQUEST_URI} !\\.(svg|ico|png|jpe?g|webp|css|js|woff2?|txt|xml)$
  RewriteRule ^ under-construction.html [L]
`))
  // keep search engines from indexing the holding page
  writeFileSync(resolve(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
}

console.log(`post-generate: ${pages.length} pages, api/ copied, robots.txt written (base ${base})${construction ? ', UNDER CONSTRUCTION page on' : ''}`)
