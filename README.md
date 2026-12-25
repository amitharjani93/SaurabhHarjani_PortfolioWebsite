# Saurabh Harjani — Legal & Business Advisory

An advocate’s portfolio focused on property title searches and real estate due
diligence, with corporate advisory, trade marks, insolvency and disputes.

Built with **Astro**, **TypeScript** and **Tailwind CSS v4**. It ships as static
files with almost no client-side JavaScript, and deploys to GitHub Pages.

---

## Contents

1. [Requirements](#requirements)
2. [Development](#development)
3. [Testing](#testing)
4. [Content configuration — what to edit](#content-configuration--what-to-edit)
5. [Adding an Insight article](#adding-an-insight-article)
6. [Adding a practice area](#adding-a-practice-area)
7. [Consultation inquiries and the future backend](#consultation-inquiries-and-the-future-backend)
8. [Analytics](#analytics)
9. [Production build](#production-build)
10. [GitHub Pages deployment](#github-pages-deployment)
11. [Custom domain](#custom-domain)
12. [Before launch — outstanding items](#before-launch--outstanding-items)
13. [Project structure](#project-structure)

---

## Requirements

- **Node.js 20.19+ or 22 LTS** (22 is recommended; CI uses it)
- npm 10+

```bash
node -v   # should print v20.19.x or v22.x
```

### Pinned dependencies

Three versions are pinned exactly rather than with a caret. Each has a reason:

| Package | Pin | Why |
| --- | --- | --- |
| `astro` | `5.12.9` | Later releases require Node 20.19+; loosen once everyone is on Node 22 |
| `tailwindcss`, `@tailwindcss/vite` | `4.1.11` | Later releases import `util.styleText`, which Node 20.11 does not have |
| `vite` | `6.3.5` | Keeps Vitest on the same major as Astro's bundled Vite |
| `@playwright/test` and `playwright-core` (override) | `1.66.1` | Keep the runner and axe on one `Page` type and support Ubuntu 26.04 on GitHub Actions |

On Node 22 the first three can be relaxed. Run `npm run verify` afterwards.

---

## Development

```bash
npm install
npm run dev       # http://localhost:4321/SaurabhHarjani_PortfolioWebsite
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reloading |
| `npm run check` | TypeScript and Astro diagnostics |
| `npm run build` | Type-check, then produce the static site in `dist/` |
| `npm run build:fast` | Build without the type-check |
| `npm run preview` | Serve `dist/` exactly as it will be deployed |
| `npm run verify` | **Run before every pull request** — types, unit tests, build, build-output assertions |
| `npm run test:unit` | Unit and content-contract tests |
| `npm run test:build` | Assertions against the built `dist/` |
| `npm run test:e2e` | Browser, accessibility and responsive tests |
| `npm run hooks:install` | Enable the pre-push hook that runs `verify` |

Testing is documented in full in **[TESTING.md](TESTING.md)** — what each tier
covers, how CI is wired, and how to make the checks required before a merge.

> The dev URL includes the repository name because the site is configured for a
> GitHub Pages *project* site. See [Custom domain](#custom-domain) to change it.

---

## Testing

```bash
npm run hooks:install    # once per clone — runs `verify` automatically on push
npm run verify           # before every pull request (~1 minute)
npm run test:e2e:install # once — downloads Chromium
npm run test:e2e         # browser, accessibility and responsive tests
```

Three tiers: pure-logic and content-contract unit tests, assertions against the
built HTML (links, metadata, structured data, advertising-compliance copy), and
a browser suite covering interaction, accessibility and progressive
enhancement. All three run on every pull request and again before anything is
deployed.

**[TESTING.md](TESTING.md)** documents what each tier covers, how to add tests,
and how to make the checks required before a merge.

---

## Content configuration — what to edit

Almost everything about the practice lives in **one file**.

### `src/config/site.ts`

| What you want to change | Field |
| --- | --- |
| Lawyer's name | `name`, `shortName` |
| Practice name / descriptor | `practiceName`, `tagline` |
| Professional title | `title` |
| Positioning line (hero, metadata) | `positioning` |
| Email | `contact.email` |
| Phone | `contact.phone` |
| WhatsApp | `contact.whatsapp`, `contact.whatsappEnabled` |
| Office address & map link | `contact.address` |
| Availability note | `contact.availabilityNote` |
| Bar council, enrolment number, year | `bar.*` |
| Logo file | `assets.logo` |
| Portrait photograph | `assets.portrait` |
| Social sharing image | `assets.ogImage` |
| LinkedIn / X / Instagram | `social.*` |
| Short profile summary | `profile.summary` |
| Homepage practice start year | `profile.practisingSince` — leave null until independently confirmed and approved; never infer from enrolment |
| Full biography (profile page) | `profile.biography` |
| Experience | `profile.experience` |
| Professional memberships | `profile.memberships` |
| Courts and forums | `profile.jurisdictions` |
| Languages | `profile.languages` |
| Consultation endpoint & response note | `consultation.*` |
| Analytics | `analytics.*` |
| Entry disclaimer, form notice, footer disclaimer | `compliance.*` |
| Page titles and default meta description | `meta.*` |

**Empty fields are safe.** Anything set to `null` or left as an empty array is
omitted from the site — no gaps, no placeholder text, and nothing invented in
the structured data. The profile page, footer and contact page each have a
designed state for "not yet supplied".

### Other configuration files

| File | Contains |
| --- | --- |
| `src/config/navigation.ts` | Header, drawer and footer navigation; the primary CTA |
| `src/config/faq.ts` | Every FAQ question and answer, tagged by page |
| `src/config/process.ts` | The Understand → Assess → Advise → Act sequence |
| `src/content/practice-areas/*.md` | Each practice area, in full |
| `src/content/insights/*.mdx` | Articles |

### Where the logo goes

The supplied artwork is at **`public/brand/logo-saurabh-harjani.jpeg`**.

The header, footer and portrait placeholder do **not** use that JPEG. They
render the lockup in live type (`src/components/Logo.astro`) so it stays sharp
at every size, inverts cleanly on dark surfaces, and costs no network request.
The palette in the design system is sampled from the artwork.

If a vector export is produced later, drop the `.svg` into `public/brand/`,
replace the markup inside `Logo.astro`, and set `assets.logoImageIsVector: true`.

The favicon is a hand-built SVG at `public/favicon.svg` using the same monogram
and bronze rule. To add an iOS home-screen icon, drop a 180 × 180
`apple-touch-icon.png` into `public/` and add this line to the `<head>` in
`src/layouts/BaseLayout.astro`:

```astro
<link rel="apple-touch-icon" href={url('/apple-touch-icon.png')} />
```

### Where the photograph goes

Save it as **`public/profile/portrait.jpg`** (4:5 crop, around 1200 × 1500 px),
then set in `src/config/site.ts`:

```ts
portrait: '/profile/portrait.jpg',
```

Until then the profile page shows an intentional typographic panel. No stock
photograph or AI-generated likeness is used anywhere on the site.

### Where the social sharing image goes

`public/brand/og-image.jpg` is currently a copy of the logo artwork. Replace it
with a **1200 × 630** export for better results on LinkedIn and WhatsApp.

---

## Adding an Insight article

1. Create a file in `src/content/insights/`, e.g. `renewing-a-trade-mark.mdx`.
   The filename becomes the URL: `/insights/renewing-a-trade-mark`.

2. Start it with frontmatter:

```mdx
---
title: 'Renewing a trade mark'
description: 'One sentence. Used as the meta description and the list summary.'
category: 'Trade Marks'          # Trade Marks | Intellectual Property | Property | Civil Law | Legal Updates
publishDate: 2026-04-02
updatedDate: 2026-05-10          # optional
relatedPracticeArea: 'intellectual-property-trademarks'   # optional
sample: false                    # true adds a visible "Sample" banner
draft: false                     # true hides it from the built site
---

Write the article here in Markdown. Use `##` for section headings — with three
or more, a contents list appears alongside the article automatically.
```

Reading time, the date, the category, the disclaimer, the `Article` structured
data and the related-practice-area link are all handled for you.

**The three examples are retained as drafts (`sample: true`, `draft: true`).**
Drafts generate no public routes. The Insights index links to the property
title guide while there are no published articles. Before releasing an approved
article, add its route to the build and browser suites and replace the empty-state
browser check with coverage of the article and its contents links.

---

## Adding a practice area

Create a file in `src/content/practice-areas/`. The filename becomes the URL
(`/practice-areas/<filename>`). Copy an existing file for the frontmatter shape;
`src/content.config.ts` documents every field.

V2 uses four top-level practice areas across Home, Practice Areas, the FAQ,
the footer and the contact form. `topics` supplies plain-language examples
for the home links. Set `guideFor` to a parent slug for a supporting guide:
its URL remains accessible but it is not a separate practice choice. Property
title searches and corporate property checks both sit under `real-estate-property`.
FAQs replace Insights in the primary menu until articles are approved.

To attach FAQs to it, add entries to `src/config/faq.ts` with the same `faqKey`.

---

## Consultation inquiries and the future backend

The homepage action scrolls to `#consultation` below the four practice areas
and “Why clients choose us”. Home and Contact use the same form component.
An inquiry does not reserve a slot. Keep the confirmation note with the button.
The four reasons describe professional work, not endorsements. The website
focuses on experience, not degrees or unverified client counts.

The form is deliberately separated from the way inquiries are delivered. All of
that logic sits in **`src/services/consultation.ts`**, behind one function:

```ts
submitConsultation(inquiry, transport): Promise<SubmissionResult>
```

Three modes, chosen automatically:

| Mode | When | What happens |
| --- | --- | --- |
| **Endpoint** | `PUBLIC_CONSULTATION_ENDPOINT` is set | JSON `POST` to that URL. Success is reported **only** on a 2xx response. |
| **Email** | No endpoint, but `contact.email` is set | The details are composed into a pre-filled email in the visitor's own mail client. The UI states clearly that nothing has been sent yet. |
| **Unavailable** | Neither is set | The form explains that online submission is not available and points to the other contact routes. |

An endpoint acknowledgement confirms acceptance by the service, not inbox
delivery. If scripts are disabled or fail to load, the form stays hidden and
the direct phone and email links remain available.

### Direct delivery without an email draft

GitHub Pages cannot send mail. The simplest option is an approved hosted form
service such as [Formspree](https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax/).
Verify the destination in the provider account and configure email notifications.
For more control over retention and validation, use a separately hosted function
with a [restricted sending binding](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/).
Keep the recipient fixed on the server and any API credentials out of the browser.

1. Have the advocate approve the provider, processing location, retention and
   privacy notice before collecting real inquiries. Keep document uploads off.
2. Require an HTTPS JSON endpoint accepting `submitConsultation()`'s fields.
   Allow the website origin, validate fields server-side, rate-limit submissions
   and avoid logging message bodies. Return 2xx only on acceptance, without a
   redirect. Do not automatically retry a timeout: delivery may have occurred.
3. Use `PUBLIC_CONSULTATION_ENDPOINT` locally for a test build. It is public,
   not a place for credentials. The comparison deployment deliberately clears
   the endpoint for both snapshots. Do **not** set the shared repository variable
   to test staging: it applies to the original root site. Enable staging only
   with a separate, reviewed configuration after provider approval.
4. Test success and rejection with the browser mock, then use a consenting
   recipient and synthetic details to confirm actual delivery, reply-to and
   failure handling before release. Never test with client information.

Document uploads are switched off (`consultation.attachmentsEnabled: false`)
because static hosting cannot receive files. Turn it on once an endpoint that
accepts multipart uploads exists.

---

## Analytics

Nothing is loaded by default. No third-party script runs, no cookies are set,
and there is no cookie banner — because there is nothing to consent to.

To enable a cookieless provider, set `analytics` in `src/config/site.ts`:

```ts
analytics: {
  provider: 'plausible',
  domain: 'saurabhharjani.com',
  scriptUrl: null,      // only for self-hosted installs
  websiteId: null,      // Umami only
},
```

If a provider that sets cookies is introduced, the privacy policy must be
updated and a consent mechanism added with it.

---

## Production build

```bash
npm run build     # type-checks, then writes dist/
npm run preview   # serve dist/ exactly as deployed
```

`dist/` is a complete static site and can be hosted anywhere.

---

## GitHub Pages deployment

A workflow is included at `.github/workflows/deploy.yml`. It builds on every
push to `main` and publishes with the official Pages actions.

**One-time setup:**

1. Push this branch and merge it into `main`.
2. Go to **Settings → Pages**.
3. Under **Source**, choose **GitHub Actions**.

That is all. The workflow uses `actions/configure-pages` to resolve the correct
origin and base path, so it is correct for a project site, a user site and a
custom domain without editing anything.

### Configuring the base path manually

`astro.config.mjs` reads two environment variables, both with defaults:

| Deployment | `SITE` | `BASE_PATH` |
| --- | --- | --- |
| Project site (`username.github.io/repo`) | `https://username.github.io` | `/repo` |
| User site (`username.github.io`) | `https://username.github.io` | `/` |
| Custom domain | `https://example.com` | `/` |

The defaults in the file assume a project site named
`SaurabhHarjani_PortfolioWebsite` under the user `saurabhharjani`. **Change those
two defaults to the real account and repository**, or set the variables in
`.env`.

Every internal link goes through the `url()` helper in `src/lib/url.ts`, so no
asset or link breaks when the base path changes.

`public/.nojekyll` is present so GitHub Pages serves Astro's `_astro/` directory
rather than stripping it.

---

## Custom domain

1. Add a `CNAME` file to `public/` containing only the domain:

   ```
   saurabhharjani.com
   ```

2. At the DNS provider, create either:
   - an `ALIAS`/`ANAME` record for the apex domain pointing at
     `username.github.io`, or four `A` records to GitHub's Pages IPs; and
   - a `CNAME` record for `www` pointing at `username.github.io`.

3. In **Settings → Pages**, enter the domain and tick **Enforce HTTPS** once the
   certificate has been issued.

4. Update the defaults in `astro.config.mjs`:

   ```js
   const SITE = process.env.SITE ?? 'https://saurabhharjani.com';
   const BASE_PATH = process.env.BASE_PATH ?? '/';
   ```

Canonical URLs, Open Graph tags, the sitemap and `robots.txt` all follow
automatically.

---

## Before launch — outstanding items

Nothing on this site invents a credential, a statistic, a testimonial or a
client. The following must be supplied and reviewed before it goes live.

**Information needed**

- [ ] Confirm the configured email and phone; add a chambers address only if supplied
- [ ] Bar Council of enrolment, enrolment number and year
- [ ] Confirm experience descriptions and the four reasons on Home
- [ ] Courts and forums before which the practice appears
- [ ] Languages the practice works in
- [ ] Professional photograph
- [ ] LinkedIn or other professional profile URLs, if any
- [ ] Confirmation that every service category listed on the practice area pages
      is actually offered
- [ ] Confirm the final domain and base path; check HTTPS and email handoff on a real device
- [ ] Keep `site.indexable` false until express approval. This is not access control.

**Review needed by the advocate**

- [ ] `src/pages/legal-disclaimer.astro` — full text
- [ ] `src/pages/privacy-policy.astro` — full text
- [ ] `src/config/site.ts` → `compliance.*` — form notice, footer disclaimer and
      the optional entry disclaimer
- [ ] Whether the entry disclaimer should be switched on
      (`compliance.entryDisclaimerEnabled`)
- [ ] `src/config/faq.ts` — all answers
- [ ] The biography and philosophy text in `profile`
- [ ] Practice area descriptions in `src/content/practice-areas/`

Check applicable Rule 36 website particulars and intimation/approval requirements
before publication. A disclaimer and the copy tests are not legal clearance.

---

## Project structure

```
public/
  brand/              logo artwork and the social sharing image
  profile/            portrait photograph goes here
  favicon.svg
  .nojekyll           required for GitHub Pages

src/
  components/         Header, Footer, Logo, Hero, forms, cards, icons
  config/             site.ts, navigation.ts, faq.ts, process.ts
  content/
    practice-areas/   one Markdown file per area
    insights/         one MDX file per article
  layouts/            BaseLayout.astro
  lib/                base-path-aware URL helpers, date and reading-time
  pages/              routes
  services/           consultation.ts, analytics.ts
  styles/             global.css — the whole design system
  content.config.ts   collection schemas
```

### Routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/profile` | Profile |
| `/practice-areas` | Practice areas index |
| `/practice-areas/property-title-search` | Property Title Search and Due Diligence |
| `/practice-areas/real-estate-property` | Real Estate and Property Law |
| `/practice-areas/corporate-commercial-advisory` | Corporate and Commercial Advisory |
| `/practice-areas/intellectual-property-trademarks` | Intellectual Property Rights |
| `/practice-areas/insolvency-restructuring` | Insolvency and Restructuring |
| `/practice-areas/civil-matters` | Civil and Commercial Disputes |
| `/insights` | Insights index |
| `/insights/<slug>` | Approved, non-draft articles only |
| `/contact` | Consultation request |
| `/faq` | Frequently asked questions |
| `/legal-disclaimer` | Legal disclaimer |
| `/privacy-policy` | Privacy policy |
| `/404` | Not found |
| `/sitemap-index.xml`, `/robots.txt` | Generated at build time |
