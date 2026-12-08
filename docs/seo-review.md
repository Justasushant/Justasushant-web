# SEO and sharing review

## Implemented

- Shared metadata source for all 105 published pages, with unique titles and descriptions, HTTPS canonicals, Open Graph and Twitter cards.
- New versioned 1200×630 orange/avatar social image: `/og-sushant-orange-v4.png`. The unversioned image remains updated for compatibility.
- Visible initial HTML for each page, with matching personal copy, component descriptions, crawlable links and usage examples. React replaces this progressive fallback with interactive content after loading. Visitors without JavaScript can still read and navigate the site.
- Person, Organization, WebSite, ProfilePage, CollectionPage, SoftwareSourceCode and breadcrumb structured data where relevant. Social identities and company URLs are included. Upstream React Bits author credits are preserved, and no ratings, licenses or publication dates are invented.
- Sitemap, robots.txt and llms.txt regenerated from the published catalog. No unpublished component URLs are added.
- Removed the catch-all homepage rewrite so Vercel can serve its generated static pages and return the custom `404.html` with an actual 404 status for unknown URLs. The 404 page has noindex metadata.
- Responsive hero image preloads, correct light color-scheme metadata and standard content-type/referrer headers.

## Verification

`npm run build` generates the static site. `npm run check:seo` checks every sitemap URL for unique metadata, one visible H1, canonical agreement, structured data, existing internal links and assets, indexability, robots configuration and social-image dimensions. Production HTTP status checks are also required after deployment.

## Account-side work

Google Search Console and Bing Webmaster Tools verification/submission require access to the owner's accounts. No verification token was supplied, and these accounts are not connected here. Submit `https://sushant.coneiz.com/sitemap.xml` once the property is verified. Indexing, rankings and third-party preview refresh timing are controlled by those services; an existing Discord message may keep its cached preview.

## Sources

- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://vercel.com/docs/project-configuration/vercel-json
