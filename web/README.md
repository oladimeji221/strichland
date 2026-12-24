# strichlandlp.com

The Strichland Law Practice website: Nuxt pages generated as static HTML, plus a small PHP API
for the dashboard at `/admin`. It runs on ordinary cPanel hosting (Apache + PHP 7.4 or later).
No database and no WordPress.

| Folder | What it holds |
| --- | --- |
| `app/` | Pages, components, styles and fixed copy (`app/content/firm.js`: practice areas, about text, values) |
| `api/` | PHP API: public content, contact and newsletter forms, dashboard, share previews, sitemap |
| `seed/content.json` | Starting content for the dashboard: team, contact details, stats, articles, roles |
| `public/` | Files copied as-is: `.htaccess`, icons, team and article images |
| `site.config.js` | Domain, phone, address and other details used for SEO and structured data |

## Develop

```bash
npm install
npm run dev        # http://localhost:3000, with the PHP API on :8787
```

Dashboard data in development lives in `.dev-site/`. Delete that folder to start again from
`seed/content.json`. The first dashboard login uses the password in `api/_config.php`.

## Build

```bash
npm run generate
```

The site is written to `.output/public/`. This includes the API, `.htaccess`, `robots.txt` and the pages.

To bake the content currently on the live site into the pages, pass `CONTENT_URL`. Do this for every build after launch, so the static HTML and Google see what the firm has published:

```bash
CONTENT_URL=https://strichlandlp.com/api/content.php npm run generate
```

To test the build under XAMPP, run `npm run generate:xampp`, then open http://localhost/strichland/web/.output/public/.

## Deploy to cPanel

First launch:

1. Back up the current WordPress site (cPanel → Backup, or download `public_html` and the database).
2. Move the old WordPress files out of `public_html` (for example into `public_html_old`).
3. Upload the **contents** of `.output/public/` into `public_html`. Include the hidden `.htaccess` file.
4. Open `https://strichlandlp.com/admin`, sign in with the set-up password from `api/_config.php`, and choose a new password straight away.
5. In `api/_config.php` on the server, set `notify_email` if enquiries should go to an address other than the contact email.

Later updates: upload the new build over the old one. **Never delete or overwrite** these two folders on the server. They are created by the site and hold everything the firm has added:

- `storage/`: dashboard content, password, messages, CVs, subscribers (blocked from the web)
- `uploads/`: images uploaded in the dashboard

Old WordPress addresses (`/our-team`, the article URLs, `/wp-admin`) redirect to the new pages. The rules are in `public/.htaccess`.

## Under construction mode

Build with `UNDER_CONSTRUCTION=1` (e.g. `UNDER_CONSTRUCTION=1 npm run generate`) and every public
address shows a branded holding page with the firm's phone, WhatsApp, email, office and hours (taken
from `seed/content.json`). Search engines are asked not to index it. On cPanel the dashboard
(`/admin`) and the API keep working, so staff can prepare content before launch.

The page itself is `scripts/under-construction.html`. The Netlify preview has the flag switched on in
`netlify.toml`; delete that line and redeploy to show the full site.

## How content flows

- Pages are pre-rendered at build time with the content from `CONTENT_URL`, or from `seed/content.json` if it isn't set.
- In the browser, each page refreshes from `api/content.php`. Dashboard changes therefore show immediately, without a rebuild.
- Articles published after the last build have no pre-rendered page. `api/share.php` serves them with their own title, description and image, so links shared on WhatsApp, LinkedIn and X preview properly.
- `/sitemap.xml` is generated live by `api/sitemap.php` and always lists every published article.

## Dashboard (for the firm)

Go to `https://strichlandlp.com/admin`.

- **Resources**: write articles in the editor (headings, bold, links, lists, quotes, images). Add a cover image and press **Publish**. **Save draft** keeps an article private. Press Ctrl/Cmd + S to save while writing.
- **Team**: add people, change roles, bios and photos, reorder within each section, or hide a profile without deleting it.
- **Careers**: add open roles. Closed roles stay in the dashboard but leave the website.
- **Contact details**: phone numbers, WhatsApp, email, offices, opening hours, social links and the "firm in numbers" counters.
- **Inbox**: enquiries and job applications, with CV downloads. A copy of each is also emailed.
- **Subscribers**: newsletter sign-ups, with a CSV download for Mailchimp, Brevo or similar.
- **Account**: change the password and download a backup of all content.
