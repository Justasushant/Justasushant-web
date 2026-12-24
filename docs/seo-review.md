# SEO and sharing review

Last updated 2026-12-24. Everything below covers the 141 published pages: home, Lab, 11 category pages, 127 components and Projects.

## How it works

- **Real pages in the HTML.** `scripts/seo-build.mjs` renders the app for every address and writes the finished page into its HTML file. Search engines, link previews and slow phones get the full text, links and code example before any JavaScript runs. React swaps in the live version on its first render.
- **Titles and descriptions people search for.** `src/seo/search.js` holds the search name, title and description of every component (for example "React Typewriter Effect" instead of only "Typewriter"). Category titles are in `src/data/labCategories.js`. The build warns about long or repeated ones.
- **Page order.** Home, then Lab, then the category pages, then the components. Each component links to four related ones and to its category, in a fixed order, so every component gets a similar number of links.
- **Structured data.** Person, Organization, WebSite, ProfilePage, CollectionPage, SoftwareSourceCode (with image and dates) and breadcrumbs. No ratings or made-up numbers.
- **Sitemap.** Each Lab page carries the date its components last changed (`src/data/changelog.js`) and its share image. `robots.txt` and `llms.txt` are written by the same build.
- **Share images.** `scripts/make-og.mjs` photographs the real component for each Lab page and saves a 1200×630 JPEG in `public/og/`. Home and Projects keep `/og-sushant-orange-v4.png`.
- Unknown addresses return a real 404 page that is not indexed.

## Adding a component

1. Add its entry to `src/seo/search.js`, plus the licence, credit and changelog date as usual.
2. With the dev server running: `node scripts/make-og.mjs <slug> <category-slug> lab`.
3. `npm run build`, then `npm run check:seo`. The check fails if the share image is missing, a title is too long, or the page text is not in the HTML.

## Where the best chance is

General searches such as "animated React components" are led by large, well-known libraries. "React page transition" results are mostly small packages and tutorials, so that category page is the strongest opening. This comes from looking at the results pages. No search volumes were measured.

## Account-side work

Google Search Console and Bing Webmaster Tools need the owner's sign-in. Verify the site there and submit `https://sushant.coneiz.com/sitemap.xml`. After a few weeks, the Performance report shows which searches bring visits, and that should decide what to improve next.

## Sources

- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://vercel.com/docs/project-configuration/vercel-json
