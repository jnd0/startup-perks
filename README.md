# StartupPerks

Open-source directory of startup credits, discounts, and eligibility requirements.

The goal is simple: help founders find real perks in one clean place, then let the community keep the list current through pull requests.

## Stack

- Astro (latest)
- Bun
- Astro Content Collections with schema validation

## Quick start

```bash
bun install
bun run dev
```

Open `http://localhost:4321`.

Optional environment variables:

```bash
PUBLIC_REPO_URL=https://github.com/your-org/startupperks
PUBLIC_REPO_BRANCH=main
PUBLIC_SUBMISSION_API_URL=https://startup-perks-submit-api.<your-subdomain>.workers.dev/api/submit-perk
PUBLIC_SITE_URL=https://startup-perks.com
```

The repo currently defaults to `https://github.com/jnd0/startup-perks` and `main` if these are not set. Set these vars only if you want to override those defaults.
If `PUBLIC_SUBMISSION_API_URL` is set, the submit form creates a PR automatically via the Worker API, so contributors do not need GitHub accounts.
`PUBLIC_SITE_URL` controls canonical URLs and sitemap domain during build.

## Deploy to Cloudflare Pages

### Dashboard setup

1. Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git.
2. Select this repository and the default branch.
3. Configure build settings:
   - Build command: `bun run build`
   - Build output directory: `dist`
   - Root directory: repository root
4. Set environment variables for Preview and Production:
    - `PUBLIC_REPO_URL=https://github.com/your-org/startupperks`
    - `PUBLIC_REPO_BRANCH=main`
    - `PUBLIC_SITE_URL=https://startup-perks.com`
5. Save and deploy.

### Wrangler CLI (optional)

```bash
bun add -D wrangler
bunx wrangler login
bun run build
bunx wrangler pages deploy dist --project-name startupperks
```

If you want to publish as a Worker with static assets instead of Pages, this repo includes `wrangler.jsonc`.

```bash
bun run build
bunx wrangler deploy
```

Notes:

- This project is static Astro output (`dist/`), so no Cloudflare adapter is required.
- Bun is only needed at build time. If your Pages image does not support Bun, use `npm run build` as fallback.
- Cloudflare Workers with static assets do not support runtime Worker variables; use build-time envs or rely on the repository defaults in this codebase.
- SEO assets are generated at build time: `dist/sitemap-index.xml` and `public/robots.txt`.

## Outbound click tracking

Outbound "Visit provider" links on perk pages go through a private redirect route instead of linking directly to the provider:

```text
/perks/shor-payroll/  ->  Visit provider  ->  /go/shor-payroll/  ->  302 to the tagged provider URL
```

How it works:

- An Astro integration in `astro.config.mjs` regenerates `functions/go/_map.ts` on every build. It maps every active perk id to its tagged `applyUrl`, so adding a perk makes it trackable automatically. Set `DISABLE_REDIRECTS=1` at build time to fall back to direct provider links.
- All outbound website links, including provider buttons, official sources, Markdown links and GitHub submissions, include `utm_source=startup-perks.com` unless the URL already has a source tag. The tag is also present on direct links when redirects are disabled. The site does not forward visitor query parameters.
- For a commission-earning link, set `affiliate: true` alongside the provider-issued `applyUrl` and keep `sourceUrl` as the direct official page. This displays a disclosure next to the button and marks it with `rel="sponsored"`. A source tag alone does not earn commission.
- The production Worker (`worker/index.ts`, wired up by `wrangler.jsonc` via `main` + the `ASSETS` binding) serves static assets first and handles `/go/*` requests itself, so redirects work on the deployed Worker.
- `bun run dev` handles `/go/*` with a dev-server middleware injected by the same integration (redirect only, no counting).
- Cloudflare Pages deployments are also supported via `functions/go/[slug].ts`.
- Clicks are recorded with an atomic SQL upsert (`INSERT ... ON CONFLICT ... DO UPDATE SET clicks = clicks + 1`) against a D1 database, so concurrent clicks never overwrite each other. The write runs through `waitUntil`, so redirects are never delayed by it, and a missing/misconfigured table logs an error without breaking the redirect.

To enable counting in production, create a D1 database and bind it once:

```bash
bunx wrangler d1 create startupperks-stats
```

Run the table DDL (exported as `CLICKS_TABLE_DDL` in `shared/go-redirect.ts`):

```bash
bunx wrangler d1 execute startupperks-stats --command "CREATE TABLE IF NOT EXISTS perk_clicks (slug TEXT PRIMARY KEY, clicks INTEGER NOT NULL)" --remote
```

Then uncomment the `d1_databases` block in `wrangler.jsonc`, fill in the returned `database_id`, and redeploy.

To read click counts:

```bash
bunx wrangler d1 execute startupperks-stats --command "SELECT slug, clicks FROM perk_clicks ORDER BY clicks DESC" --remote
```

Counts live only in your D1 database and are not exposed on the public site.

## Click analytics dashboard

A private dashboard renders the click counts as a simple page:

```text
https://startup-perks.com/admin/dashboard?key=<ADMIN_KEY>
```

- Requires an `ADMIN_KEY` secret on the Worker. Requests with a missing or wrong key get `401 Unauthorized`; the check runs before any database access and uses constant-time comparison of keyed hashes.
- Add `&format=json` to get the same data as JSON (`{ totalClicks, perks: [{ slug, clicks }] }`) for scripts or exports.
- Pages always send `Cache-Control: no-store`, so nothing is cached at the edge.
- Locally (`bunx wrangler dev --local`), set `ADMIN_KEY=<value>` in `.dev.vars` (gitignored). Without a D1 binding the page shows a friendly fallback instead of erroring.

Set the secret once:

```bash
bunx wrangler secret put ADMIN_KEY
```

Use a long random value (for example `openssl rand -hex 24`). Rotating the key replaces the secret immediately. The key travels in the URL, so treat the dashboard URL like a password: do not share it publicly.

Note: `astro preview` serves plain static output and does not handle `/go/*`; use `bun run dev` or a deployed Worker to exercise redirects.

## Automated submissions API

The repository includes a separate Worker API at `workers/submit-api/` for automatic PR creation.

Deploy it with:

```bash
bunx wrangler secret put GITHUB_TOKEN --config workers/submit-api/wrangler.toml
bunx wrangler deploy --config workers/submit-api/wrangler.toml
```

Then set `PUBLIC_SUBMISSION_API_URL` in your frontend deployment to:

```text
https://startup-perks-submit-api.<your-subdomain>.workers.dev/api/submit-perk
```

## Project structure

```text
/
├── src/
│   ├── content/perks/        # One markdown file per perk
│   ├── components/           # UI components
│   ├── layouts/              # Shared layout and metadata
│   └── pages/                # Astro routes
├── functions/go/             # Pages Function redirect entry (Pages deployments)
│   └── _map.ts               # Generated at build time (gitignored)
├── worker/                   # Production Worker entry: assets + /go/ redirects
├── shared/                   # Redirect logic shared by Worker and Pages Function
├── CONTRIBUTING.md
└── .github/
    ├── workflows/validate.yml
    └── PULL_REQUEST_TEMPLATE.md
```

## Add a new perk

1. Create a new file in `src/content/perks/`.
2. Use kebab-case filename, for example: `cloudflare-startups.md`.
3. Fill required frontmatter fields (`company`, `title`, `eligibility`, `applyUrl`, `sourceUrl`, etc).
4. Run the checks locally:

```bash
bun run check
```

5. Open a pull request.

For full details, see `CONTRIBUTING.md`.

You can also use the homepage `Submit perk` form to generate a valid perk file and open GitHub with prefilled content.

## Notes

- Perk values and eligibility frequently change.
- Every entry should include an official source URL.
- If data is uncertain, mark it clearly in the summary/body and avoid overconfident claims.

## Release checklist

- README, CONTRIBUTING, and AGENTS docs are accurate.
- `.gitignore` covers local/build/deploy artifacts.
- `bun run check` passes.
- License is added before publishing (recommended: Apache-2.0 for code and CC BY 4.0 for content).

## License

- Code in this repository is licensed under `Apache-2.0` (see `LICENSE`).
- Perk/content data in `src/content/perks/` is licensed under `CC BY 4.0` (see `LICENSE-CONTENT`).

## Directory and sponsorship

Search, category, funding stage, sort and verified filters are encoded in the URL.
Saved offers use the current browser's local storage. The check mark requires
both `verified: true` and a review within 90 days of the build. Rebuild regularly
to age out badges. Inactive listings retain their archived URL but are excluded
from results, the sitemap, related suggestions and tracking redirects.

The enquiry page at `/advertise/` uses the existing contact mailbox. Its audience
figures are a dated snapshot. Refresh the period, visits, total page views,
views for `/` and page views referred by `www.google.com` together in
`src/pages/advertise.astro` from Cloudflare Web Analytics with bots excluded.
Use the same date range for all figures and check the sample percentage in the
source note. The page calculates views per visit and both percentages at build time.

To run a campaign, set `PUBLIC_SPONSOR_PERK` to the slug of an approved active offer and
rebuild. Unset it and rebuild when the campaign ends. A separate sponsored link
uses the provider's HTTPS application URL with UTM parameters. The provider
measures attribution. This does not change rankings or verification.
Provider marks come from the Iconify Logos collection and belong to their owners.

## Browsing and offer updates

The static browse index at `/perks/` links to category and startup stage pages.
The homepage search matches every word across the offer fields and recognizes
aliases such as GCP and hosting. Older filter URLs still accept names such as
Payroll and Bootstrap. The group definitions live in `src/catalog.ts`.
Both value sorts put offers without a displayed USD ranking last.

RSS readers can follow `/updates.xml`. Set `changedAt` on new listings and
when the offer materially changes. A routine review only changes
`lastVerified`. Archived entries are omitted. To offer email subscriptions,
connect the RSS URL to your newsletter service and set `PUBLIC_NEWSLETTER_URL`
to its hosted HTTPS signup page at build time. The link stays hidden when unset.
The directory itself does not store email addresses or send mail.

Run `bun test` and `bun run check` before publishing. The link check covers
active listings, while the build still validates archived frontmatter.

## Cloudflare routing

The main Worker uses the generated 404 page for missing assets and handles
`/go/` and `/admin/` before static routing. The optional www redirect is
isolated so the main domain can keep serving static assets directly.
After confirming that the startup-perks.com zone is in the target account
and www is unused, deploy the separate Worker with
`bunx wrangler deploy --config workers/www/wrangler.jsonc`.
Its custom domain provisions DNS and TLS for www.startup-perks.com.
Check that a request to www returns a 301 to the same path and query on
startup-perks.com. The main Worker deployment alone does not publish www.
