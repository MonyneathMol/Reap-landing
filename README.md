# Reap landing page

`public/` is the site. `functions/api/lead.js` saves emails to a Cloudflare D1 database.

## First deploy

Needs Node.js and a Cloudflare account. Run these inside this folder:

    npx wrangler login
    npx wrangler d1 create reap-leads

Paste the `database_id` it prints into `wrangler.toml`, then:

    npx wrangler d1 execute reap-leads --remote --file schema.sql
    npx wrangler pages project create reap-mac --production-branch main
    npx wrangler pages deploy --branch main

Deploy with these commands, not by dragging the folder into the dashboard: the email form needs `functions/`.

If the address is not `reap-mac.pages.dev`, change it in the `<head>` of `public/index.html` and deploy again. Link previews depend on it.

## See your leads

    npx wrangler d1 execute reap-leads --remote --command "SELECT email, source, created_at FROM leads ORDER BY id DESC"

`source` is the `utm_source` in the link (for example `?utm_source=facebook`), or else the site the visitor came from.

## Release a new version

Put the new DMG in `public/download/`, replace `Reap-1.2.dmg` in `public/index.html`, `public/app.js` and `functions/api/lead.js`, then run the deploy command again.

## Try it locally

    npx wrangler d1 execute reap-leads --local --file schema.sql
    npx wrangler pages dev --d1 DB=YOUR_DATABASE_ID
