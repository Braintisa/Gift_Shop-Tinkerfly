# Welcome to your Lovable project

## Search visibility after deployment

- Set `NEXT_PUBLIC_SITE_URL=https://tinkerfly.lk` on the production host. The homepage, `/collections`, collection pages and bouquet pages use this domain for their canonical URLs and sitemap.
- Keep the live MySQL `DATABASE_URL` available to the Next.js app. Public pages and `/sitemap.xml` use the same active catalog as the storefront. Keep previews private or configure the preview host to avoid indexing.
- Verify `tinkerfly.lk` in Google Search Console. DNS verification covers the whole domain. For an HTML-tag verification from a URL-prefix property instead, set `GOOGLE_SITE_VERIFICATION` to the tag's `content` value and redeploy.
- Submit `https://tinkerfly.lk/sitemap.xml` in Search Console. Use URL Inspection on the homepage, a collection and a bouquet to check their canonical URLs and rendered product information.
- Check bouquet pages with Google's Rich Results Test. Published prices use LKR. Availability is confirmed through WhatsApp, so product markup does not claim in-stock status or promise eligibility for Google Shopping.
