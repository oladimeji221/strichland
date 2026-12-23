// Starts the PHP API (http://127.0.0.1:8787) and Nuxt (http://localhost:3000) together.
// Dashboard data and uploads in development live in ./.dev-site (git-ignored).
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const site = resolve(root, '.dev-site')
mkdirSync(site, { recursive: true })

const xampp = '/Applications/XAMPP/xamppfiles/bin/php'
const php = process.env.PHP_BIN || (existsSync(xampp) ? xampp : 'php')
const api = spawn(php, ['-S', '127.0.0.1:8787', resolve(root, 'scripts/php-router.php')], {
  cwd: root,
  env: { ...process.env, SL_ROOT: site },
  stdio: ['ignore', 'ignore', 'inherit'],
})
api.on('error', (e) => console.error(`\nCould not start PHP (${php}). Set PHP_BIN=/path/to/php.\n`, e.message))

// server-side rendering reads the same dashboard content as the browser
const env = { ...process.env, CONTENT_URL: process.env.CONTENT_URL || 'http://127.0.0.1:8787/api/content.php' }
const nuxt = spawn(process.execPath, [resolve(root, 'node_modules/nuxt/bin/nuxt.mjs'), 'dev'], { cwd: root, stdio: 'inherit', env })
const stop = () => { api.kill(); nuxt.kill(); process.exit() }
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
nuxt.on('exit', stop)
