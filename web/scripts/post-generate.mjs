// Runs after `nuxt generate`. Turns .output/public into the folder you upload to public_html:
//  1. copies the PHP API (api/) into it, with the SPA shell as api/_template.html for share.php,
//     the starting content as api/_seed.json and the list of pre-rendered pages as api/_pages.json
//     (used by api/sitemap.php);
//  2. writes robots.txt;
//  3. for sub-folder builds (e.g. XAMPP), adds RewriteBase and fixes the 404 path in .htaccess.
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

console.log(`post-generate: ${pages.length} pages, api/ copied, robots.txt written (base ${base})`)
