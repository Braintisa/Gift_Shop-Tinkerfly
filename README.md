# Welcome to your Lovable project

## Local development with the shop data

With Node.js 24 and the data-only MySQL export, run:

```powershell
npm ci
npm run db:import -- "D:/Works/Tinkerfly/tinkerfly.sql"
npm run dev -- --hostname 127.0.0.1
```

The importer creates `.data/tinkerfly.sqlite`, refuses to overwrite an existing local database, and keeps the data and admin signing key out of Git. It imports the existing admin accounts with hashed passwords so their existing email and password still work at `/admin`. Legacy recovery keywords are omitted. `DATABASE_URL` takes precedence when configured. For a hosted MySQL setup, configure `ADMIN_SESSION_SECRET` with a random value of at least 32 characters before using the admin panel.

If you have forgotten an imported admin password, run `npm run db:admin-reset -- you@example.com` in your terminal. It generates and displays a new password for that account in the local database only.

## Search visibility after deployment

- Set `NEXT_PUBLIC_SITE_URL=https://tinkerfly.lk` on the production host. The homepage, `/collections`, collection pages and bouquet pages use this domain for their canonical URLs and sitemap.
- Keep the live MySQL `DATABASE_URL` available to the Next.js app. Public pages and `/sitemap.xml` use the same active catalog as the storefront. Keep previews private or configure the preview host to avoid indexing.
- Verify `tinkerfly.lk` in Google Search Console. DNS verification covers the whole domain. For an HTML-tag verification from a URL-prefix property instead, set `GOOGLE_SITE_VERIFICATION` to the tag's `content` value and redeploy.
- Submit `https://tinkerfly.lk/sitemap.xml` in Search Console. Use URL Inspection on the homepage, a collection and a bouquet to check their canonical URLs and rendered product information.
- Check bouquet pages with Google's Rich Results Test. Published prices use LKR. Availability is confirmed through WhatsApp, so product markup does not claim in-stock status or promise eligibility for Google Shopping.
