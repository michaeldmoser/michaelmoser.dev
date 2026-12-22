# Launch

The site is soft-launched when every box below is checked: it is live on
`https://michaelmoser.engineer`, verified, and measured, but not yet promoted. Promotion waits
for the launch posts.

## Checklist

- [ ] Home and About copy reviewed.
- [x] About carries the career as prose (PER-24); the Experience page is retired (PER-25) and
      `/experience/` 301s to `/about/`.
- [x] A test email to `reachoutto@michaelmoser.engineer` arrived (verified in PER-26).
- [x] The `PRIVATE_TERMS` build secret is set. Proof: `cf builds list` shows it on the Workers
      Builds trigger, and the landing build passed the private-terms gate.
- [ ] LinkedIn Post Inspector check passed, or noted as skipped while there are no posts.
- [ ] Cloudflare Web Analytics automatic setup is enabled for `michaelmoser.engineer`, and page
      views appear in the dashboard.
- [x] A visible change was pushed to `main`; after Workers Builds finished, `npm run smoke`
      passed and the change was live on `https://michaelmoser.engineer`.

## Smoke check

`npm run smoke` checks the live production site and exits non-zero on any failure. Each response
is checked on its own, without following redirects:

- `/`, `/about/` and `/writing/` return 200 as `text/html`; `/feed.xml` and `/sitemap.xml` return
  200 as XML.
- `www.michaelmoser.engineer`, `michaelmoser.dev` and `www.michaelmoser.dev`, at `/` and
  `/about/`, each return 301 to the same path on `https://michaelmoser.engineer`.
- `/does-not-exist/` returns 404.
- No response sets a cookie.

## Web Analytics: a dashboard exception

Cloudflare Web Analytics is enabled through Cloudflare's automatic setup for the proxied
production domain, not by a script in this repo. Dashboard: Analytics & Logs → Web Analytics →
`michaelmoser.engineer`. Because the beacon is injected only on the proxied production domain,
preview and `workers.dev` traffic is not counted.

Web Analytics is cookieless, so the site needs no consent banner and has none.
