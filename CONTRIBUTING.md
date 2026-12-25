# Contributing to StartupPerks

Thanks for helping founders save time.

## How to add a perk

Preferred fast path: use the homepage `Submit perk` form to open a prefilled GitHub PR flow.

If the site is configured with `PUBLIC_SUBMISSION_API_URL`, the same form can create a draft PR automatically without requiring the submitter to have a GitHub account.

1. Create a file in `src/content/perks/` using kebab-case.
2. Add frontmatter using the template below.
3. Add a short body note with context or caveats.
4. Run `bun run check`.
5. Open a pull request.

## Example frontmatter

```md
---
company: Example Company
title: Up to $50,000 in Example Cloud credits
summary: One sentence describing what the startup gets.
perkType: credit
amountDisplay: Up to $50,000 in credits
creditValueUsd: 50000
currency: USD
eligibility: Clear eligibility criteria in one sentence.
fundingStages:
  - Pre-seed
  - Seed
regions:
  - Global
categories:
  - Cloud
  - Infrastructure
applyUrl: https://example.com/startups
sourceUrl: https://example.com/startups
lastVerified: 2026-02-05
changedAt: 2026-02-05
verified: false
isActive: true
---

Add caveats here, such as partner-only tracks, deadlines, or limited regions.
```

## Quality bar

- Link directly to the application and the provider’s terms. Explain how to apply, any limits, what costs extra and what happens at renewal.
- Use `credit`, `discount`, `trial`, `free` (ongoing free plan) or `mixed` for `perkType`.
- Only include `creditValueUsd` for a stated USD benefit shown in `amountDisplay`. Omit it for non-USD offers, estimated conversions and variable grants.
- Choose categories and stages from `src/catalog.ts`. Specific topics such as Database are searchable and grouped under a broader category. Use Bootstrapped for self-funded teams.
- Set `changedAt` on publication and material changes for the RSS feed. Leave it alone for routine reviews. Only set `verified: true` after confirming the terms with the provider.
- Keep language factual, concise, and non-promotional.
- Do not copy marketing text directly.
- If a perk is no longer active, set `isActive: false` instead of deleting history.

## Outbound links

Use the official URLs and keep any partner-supplied referral codes or campaign tags. The build adds `utm_source=startup-perks.com` to external provider links that lack a `utm_source`, including links in the description. The “Visit provider” button uses `/go/<perk-id>/` to count clicks privately before forwarding visitors. Structured data keeps the original `applyUrl`.

## Helpful commands

```bash
bun run dev
bun run check
bun run build
```

## License

- Code contributions are licensed under `Apache-2.0`.
- Perk/content contributions in `src/content/perks/` are licensed under `CC BY 4.0`.

## Provider logos

The directory matches logos by company name, so multiple offers can share a logo. It uses a local PNG first, then the bundled Iconify Logos collection, then the company initial.

To add a missing logo, use the provider’s official icon on a transparent or white background. Check that it reads clearly at 27 × 27 pixels. Save an optimized PNG in `public/logos/` (for example, `PandaVPN` becomes `pandavpn.png` and `X-HR` becomes `x-hr.png`). Record its source in `src/provider-logos.json` using the filename without the extension as the key. Source URLs are for attribution only. The site serves icons locally.
