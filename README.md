# MMH Portfolio

A lemon-yellow, typography-led portfolio for a backend developer. Astro builds the homepage, project case studies and résumé to static files. The Blog section and `/blog` listing use articles from the Medium RSS feed. The initial name, email, work history, qualifications and projects are labeled demonstration content.

## Stack and structure

Astro and strict TypeScript render the site. Astro Content Collections validate Markdown and MDX project case studies. The server-side `rss-parser` integration fetches Medium articles during the build. Shiki highlights project code samples at build time. Tailwind CSS v4 provides the design tokens and layout utilities. GSAP and ScrollTrigger run on the homepage only when motion is appropriate. Optional GA4 loads after consent. Playwright, axe, Lighthouse, ESLint and Prettier cover validation.

```text
src/
  components/            Navigation, content cards, article lists and section primitives
  content/               Markdown and MDX project case studies
  content.config.ts      Collection loaders and validation schemas
  data/                  Profile, résumé, navigation and site settings
  layouts/               Shared HTML and metadata, project and article layouts
  lib/                   Published content, Medium RSS parsing, dates and reading time
  pages/                 Static page routes, sitemap.xml and robots.txt
  scripts/               Navigation, clipboard, motion and consent behavior
  styles/                Tailwind entry point, color and type tokens, print CSS
public/                  Favicon, Apple icon, illustrations, social artwork, licenses and PDF
scripts/                 Local static server, analytics fixture, builds for PDF, artwork and audits
tests/e2e/               Cross-browser functional, accessibility and responsive tests
.github/workflows/       CI validation
vercel.json              Static output and security headers
```

## Get started

Use Node.js 24 LTS and npm. Set up dependencies and start development.

```sh
npm ci
cp .env.example .env
npm run dev
```

Open the local URL printed by Astro. Vercel’s configuration is represented during browser tests by a small local static file server. Astro’s own preview command serves the generated files for routine inspection.

| Command                   | Purpose                                                                     |
| ------------------------- | --------------------------------------------------------------------------- |
| `npm run dev`             | Start Astro with live reload.                                               |
| `npm run check`           | Check Astro and TypeScript, including Playwright.                           |
| `npm run lint`            | Run ESLint.                                                                 |
| `npm run format`          | Format project sources.                                                     |
| `npm run format:check`    | Check Prettier formatting.                                                  |
| `npm run build`           | Generate the static site in `dist/`.                                        |
| `npm run preview`         | Preview the generated site.                                                 |
| `npm run test:e2e`        | Run Playwright and axe against the built site plus an isolated GA4 fixture. |
| `npm run resume:generate` | Print the built HTML résumé to `public/resume.pdf` with Chromium.           |
| `npm run assets:generate` | Regenerate the Apple touch icon and default sharing image.                  |
| `npm run audit`           | Run local mobile and desktop Lighthouse scenarios against `dist/`.          |

In restricted environments, set `ASTRO_TELEMETRY_DISABLED=1` when running Astro if its preference directory is unavailable. Browser checks also require browser launch and loopback access.

## Routes

- `/` has About, Skills, Experience, Projects, Blog, Education, Certifications and Contact in a single page. Resume remains available from the floating navigation.
- `/projects` and `/projects/[slug]` list and render published project case studies.
- `/blog` lists current Medium articles; `/api/medium.json` is the static JSON snapshot used by the deployment.
- `/resume` has accessible HTML, print controls and a link to `/resume.pdf`.
- `/privacy` explains browser storage, analytics and consent.
- `/404.html` is the custom error page served for missing static paths.
- `/robots.txt` and `/sitemap.xml` are prerendered at build time.

## Replace the demonstration content

1. Edit `src/data/portfolio.ts`. Replace the name, summary, interests and address, and insert public HTTPS profile links for GitHub and LinkedIn. Missing or malformed social URLs are hidden. Update the typed skills, experience, education and certification entries. Order experience newest first. Remove optional fields you do not use and store certification badges under `public/images/`.
2. Edit the default description, title, navigation or sharing image in `src/data/site.ts` as needed. Use a custom social image or edit the asset generator and rerun it. Fonts use the subset files from Fontsource and ship with their SIL Open Font Licenses in `public/fonts/`. When adding content in another alphabet, add the corresponding font subset or allow the system fallback to render it.
3. Copy [`docs/templates/project-skeleton.md`](docs/templates/project-skeleton.md) to a new lowercase kebab-case `.md` or `.mdx` file directly inside `src/content/projects/`. The template lives outside the collection, so it is not published or turned into a route. Keep an existing filename stable when editing a project because the filename determines its URL slug.
4. Change `demo` to `false` in the profile and each project you have replaced with verified material. Remove any remaining demonstrations you do not intend to publish. That switch also enables accurate Person and ProfilePage structured data from your profile. Rebuild and regenerate the résumé after editing your data.

### Project content

The project collection is defined and validated in `src/content.config.ts`. Both Markdown (`.md`) and MDX (`.mdx`) files are supported. Each file’s frontmatter supplies card and page metadata; its Markdown body supplies the case study. The copy-ready template at `docs/templates/project-skeleton.md` includes every schema field and the standard case study headings.

| Field          | Requirement                   | Meaning and behavior                                                                                                                                                |
| -------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | Required                      | Project name used in cards and page headings.                                                                                                                       |
| `summary`      | Required                      | Short project summary used in listings and metadata.                                                                                                                |
| `published`    | Required                      | Date in `YYYY-MM-DD` format; published projects are ordered newest first.                                                                                           |
| `status`       | Required                      | Free-text status such as `Prototype`, `In progress`, or `Complete`.                                                                                                 |
| `technologies` | Required                      | List of at least one technology label.                                                                                                                              |
| `featured`     | Optional; defaults to `false` | `true` adds a published project to the homepage carousel. It remains on `/projects` either way.                                                                     |
| `draft`        | Optional; defaults to `false` | `true` hides the project from the homepage, `/projects`, detail routes, and sitemap regardless of `featured`.                                                       |
| `demo`         | Optional; defaults to `true`  | Marks content as demonstration material. Set to `false` only for verified real work.                                                                                |
| `cover`        | Optional                      | Artwork object with `src` and descriptive `alt`. `src` must use `/images/<lowercase-kebab-case>.<extension>`; allowed extensions are SVG, WebP, AVIF, PNG, and JPG. |
| `repository`   | Optional                      | Public HTTP(S) repository URL. The homepage carousel shows its GitHub Repository button only when this URL exists.                                                  |
| `demoUrl`      | Optional                      | Public HTTP(S) live demo URL. The link is omitted when absent.                                                                                                      |
| `seo`          | Optional                      | Page-specific `title` and/or `description`; either nested value may be omitted.                                                                                     |

### Add, publish, hide, or remove a project

1. Copy `docs/templates/project-skeleton.md` into `src/content/projects/`, name it with a lowercase kebab-case slug such as `order-router.md`, then replace the example frontmatter and case study prompts. The filename becomes `/projects/order-router`.
2. To add a cover, put the actual image in `public/images/` and set `cover.src` to its root-relative path, for example `/images/order-router.webp`. Use an allowed extension (`svg`, `webp`, `avif`, `png`, or `jpg`), a lowercase kebab-case filename, and useful alternative text. Artwork should be optimized for the existing wide project illustration area; use a landscape image near a 2.5:1 ratio to minimize cropping. The existing SVG samples are 720×360 and are centered without stretching.
3. Add `repository: https://github.com/account/repository` only for a real public repository. Add `demoUrl` only for a working public demo. Both accept HTTP or HTTPS URLs; unavailable links should be omitted rather than filled with placeholders.
4. Set `featured: true` to show the project in the homepage carousel. Set it to `false` or omit it to keep the project only on `/projects`. The carousel and its pagination are generated from the published featured projects; no separate count or visibility field is needed.
5. Set `draft: true` to hide the project everywhere while preparing it. To publish it, set `draft: false` or remove the field, then rebuild/deploy. A draft stays hidden even if `featured: true`.
6. To remove a project, delete its Markdown/MDX entry. Remove an image from `public/images/` only if no other content refers to it. Removing or renaming an already published file also removes or changes its generated URL.

All published projects appear on `/projects` in descending publication-date order. Only published entries with `featured: true` appear in the homepage carousel. Zero featured entries omit the carousel; one featured entry displays without arrows or pagination; multiple entries receive generated navigation and indicators.

## Medium articles

The Blog section on the homepage and `/blog` listing are built from `https://medium.com/feed/@makarandhinge`. `src/lib/medium.ts` fetches and parses that RSS feed during Astro rendering. It normalizes dates, excerpts, categories, tags and reading time. Article links open the original Medium URL in a new tab. The homepage shows the three latest entries; `/blog` shows the full feed. The existing editorial list component and layout styles are shared by both views.

The build also emits `/api/medium.json`, a static JSON snapshot of the same feed, with a one-hour Vercel shared-cache header. Since this project uses static Astro output, the feed is refreshed on the next successful deployment; no browser requests are sent to Medium and no server adapter is added. The parser shares fetched data for one hour within the build process. If Medium is unavailable during a build, the page logs the fetch error and renders an empty article list rather than showing demonstration content. Run `npm run dev` with network access to preview the current feed locally; restart the dev server to clear its in-process cache.

## Branding and animation

Edit `src/styles/tokens.css` to change colors, radii or fonts. The default palette is Lemon Yellow `#FFF21A`, Charcoal Black `#171717`, and Electric Lavender `#A668FF`. Active pills render charcoal text on lavender. The project artwork in `public/images/`, the favicon, the touch icon and the sharing image are separate export assets.

The opening sequence lives in `src/scripts/intro.ts`. It draws four local SVG greetings from `src/assets/intro/`, then opens a circular reveal onto the homepage. The sequence takes three seconds and runs once per tab session. Escape or a Tab press returns keyboard users to the page. Direct anchors, reduced motion, denied storage and failed scripts bypass it. The motion script activates scroll reveals, timeline and parallax effects for desktop pointers. Native CSS view transitions run in supporting browsers. Ordinary links, landmarks, history and scroll behavior work across browsers and without JavaScript. GSAP motion is disabled or simplified when appropriate.

## Regenerate or replace the résumé PDF

```sh
npx playwright install chromium
npm run build
npm run resume:generate
npm run build
```

The generator prints `/resume` using tagged, A4-compatible print CSS, waits for local fonts and writes the output to `public/resume.pdf`. Commit the regenerated PDF with content updates. You can also overwrite that file with an accessible PDF of your choice. Keep the filename to preserve existing download links. Print layout is defined in `src/styles/print.css`.

## Domain and indexing

Set `PUBLIC_SITE_URL` to the canonical origin, including `https://`, with no path. It determines canonical and social URLs, structured data and sitemap links. The configured production origin is `https://makarandhinge.dev`. Leave `PUBLIC_ENABLE_INDEXING=false` until you have replaced the placeholder profile and verified the live domain. When you enable indexing on production, the sitemap includes indexable pages and real published entries. Demonstration detail pages, privacy, 404 and Vercel preview builds retain `noindex`. The disabled sitemap is empty. Crawlers can read the HTML noindex directive. The PDF is served with a separate noindex response header.

## GA4 and privacy

Create a GA4 web data stream for `https://makarandhinge.dev`. In the Vercel **Production** environment, set:

```env
PUBLIC_SITE_URL=https://makarandhinge.dev
PUBLIC_GA_MEASUREMENT_ID=G-F9PZ09Z5T8
```

The site includes GA only in a production build when `VERCEL_ENV=production`, the configured origin exactly matches the production domain, and the measurement ID is valid. The tag is loaded directly with Google’s `gtag.js` after the visitor grants analytics consent; no Tag Manager container is used. A missing ID, local build, Vercel preview build, or different site origin omits the tag and consent controls. Keep the measurement ID in Vercel’s Production environment only. Local and preview builds remain disabled without extra switches.

Keep Enhanced Measurement on for scroll depth, outbound clicks and file downloads. The site manually sends one `page_view` per document after consent, so turn off **Page changes based on browser history events** in the GA4 stream’s Enhanced Measurement settings to avoid extra page views from homepage anchor navigation. Sessions, engagement, device/browser details, approximate geography and traffic attribution are handled by the Google tag and GA4. Google Signals and advertising personalization are disabled.

| Event             | When it fires                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `page_view`       | Once per document after consent and tag load.                                                                           |
| `project_view`    | A project case study is viewed.                                                                                         |
| `blog_view`       | The `/blog` listing is viewed. Medium articles open on Medium and are not hosted as local detail pages.                 |
| `resume_view`     | The HTML `/resume` page is viewed.                                                                                      |
| `resume_download` | The `/resume.pdf` download link is activated. GA4 also records its standard `file_download` Enhanced Measurement event. |
| `email_copy`      | The browser confirms that the email address was copied. No address or clipboard content is sent.                        |
| `github_click`    | A GitHub profile link is activated.                                                                                     |
| `linkedin_click`  | A LinkedIn profile link is activated.                                                                                   |
| `changelog_view`  | The `/changelog` page is viewed.                                                                                        |

GA4 Enhanced Measurement also records outbound `click` events and the clicked URL, as well as standard `file_download` events. Custom event payloads contain only the canonical page path, page title, a sanitized referrer and the event name; page query strings, fragments, email addresses and clipboard contents are omitted. Review outbound URLs and GA4 data retention before enabling consent. The consent banner appears only on the production origin; the choice is saved in local storage, can be changed from **Analytics preferences**, and withdrawal disables later tag events and clears accessible GA cookies. No analytics request is made before acceptance.

See [Google’s manual page view documentation](https://developers.google.com/analytics/devguides/collection/ga4/views), [Enhanced Measurement settings](https://support.google.com/analytics/answer/9216061), and [Google’s guidance for avoiding PII](https://support.google.com/analytics/answer/6366371).

## Tests and accessibility

```sh
npm ci
npm run check
npm run lint
npm run format:check
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
npm run audit
```

Linux CI uses `npx playwright install --with-deps`. If Playwright Firefox reports “Could not find profile folder” on macOS 27, try running the suite with `CFFIXED_USER_HOME` pointing to a fresh temporary directory, or run Firefox on Linux CI. Playwright reports are written under `playwright-report/` and Lighthouse reports under `lighthouse-report/`. The functional tests verify the generated Medium feed snapshot, article links and metadata, as well as navigation, keyboard interactions, media preferences, no JavaScript, nine viewport widths, draft exclusion, PDF download, internal links and browser console output. The analytics tests use an isolated static build and a mocked Google script so they send no analytics. axe runs WCAG AA rule sets across core routes and checks the analytics dialog.

The layout uses labeled landmarks, keyboard focus rings, native menu disclosure and dialog semantics, polite copy feedback, and contrast-checked token pairs. Automated checks cover a subset of WCAG requirements. For real content, review heading structure, link text, alternative text, keyboard flow and screen-reader behavior again. The local Lighthouse audit tests the first-visit homepage, direct homepage without the intro, a code-heavy article, and desktop. A preview audit on an intentionally noindexed site can lose SEO points for crawlability.

## Vercel deployment

1. Connect the Git repository to Vercel and select Astro. Vercel can serve static Astro output without an adapter. This project sets `npm ci`, `npm run build` and `dist` in `vercel.json`.
2. Select Node.js 24, add `makarandhinge.dev`, and set `PUBLIC_SITE_URL` and `PUBLIC_GA_MEASUREMENT_ID` in the Vercel Production environment. Keep the measurement ID out of Preview and Development environments. Pull request previews stay noindexed and analytics-free.
3. Deploy and verify the canonical URL, robots and sitemap behavior, response headers, downloadable PDF and a missing path returning the custom 404 with HTTP 404. If you enable analytics, test fresh consent, opt-in and withdrawal on the actual origin.

The Vercel headers scope scripts and network access to the site and the required GA endpoints, prevent framing and MIME sniffing, and restrict browser permissions. Same-origin CSS and fonts work without inline scripts. The policy permits style attributes for Shiki code colors. Host illustrations and badge images in the static project for compatibility with the CSP.

See [Vercel’s Astro deployment guide](https://vercel.com/docs/frameworks/frontend/astro).

## Troubleshooting

- A collection entry is missing. Check the frontmatter, filename, `draft` flag and whether the list requires `featured: true`.
- A project or article URL changed. The collection ID derives from its filename. Keep existing filenames stable when changing titles.
- The homepage intro does not appear. Check your reduced-motion setting, open a fresh tab session without an anchor, and verify that session storage and JavaScript are available.
- The PDF contains older content. Rebuild, regenerate the PDF, then rebuild again so the static output contains the revised file.
- The tag does not load. Confirm the ID and deployment environments, grant consent and check for browser blocking or a CSP violation. The site remains usable with analytics off.
- A Lighthouse SEO audit flags crawlability. Use the production domain and indexing switches only after the demonstration material has been replaced.
