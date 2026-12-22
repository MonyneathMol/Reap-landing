# Reap landing page

`public/` is the site. `functions/api/lead.js` saves emails to a Cloudflare D1 database.

## Deploy

Push to `main` on GitHub. Cloudflare Pages publishes it to https://reap-landing.pages.dev in about a minute.

When you change `styles.css` or `app.js`, also change the `?v=` after its name in `public/index.html` (any new value works). Otherwise returning visitors may see the new page with the old styling.

If you add your own domain, change the address in the `<head>` of `public/index.html`. Link previews depend on it.

## See your leads

    npx wrangler d1 execute reap-leads --remote --command "SELECT email, source, created_at FROM leads ORDER BY id DESC"

`source` is the `utm_source` in the link (for example `?utm_source=facebook`), or else the site the visitor came from.

## Release a new version

Put the new DMG in `public/download/`, replace `Reap-1.2.dmg` in `public/index.html`, `public/app.js` and `functions/api/lead.js`, then push to `main`.

## Try it locally

    npx wrangler d1 execute reap-leads --local --file schema.sql
    npx wrangler pages dev --d1 DB=YOUR_DATABASE_ID
