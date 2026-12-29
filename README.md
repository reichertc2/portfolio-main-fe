# Professional Developer Portfolio

A personal portfolio website template built with Next.js. It shows a headline, About, Experience, Projects, Articles and Contact pages, with light and dark themes.

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Formik and Yup (contact form)
- Jest and Testing Library (tests)

## Requirements

- Node.js 24 (see the `engines` field in `package.json`; an `.nvmrc` is included, so `nvm use` picks it up)
- npm

## Setup

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Builds the site for production. |
| `npm run start` | Serves the production build (run `npm run build` first). |
| `npm test` | Runs the unit tests. |
| `npm run test:coverage` | Runs the unit tests with coverage and checks the coverage thresholds in `jest.config.js`. |
| `npm run type-check` | Checks TypeScript types. |
| `npm run lint` | Runs ESLint. |

## Environment variables

The contact form sends messages through a form service that needs an access key. Set it in `.env.local` in the project root (this file is git-ignored):

```bash
NEXT_PUBLIC_CONTACT_FORM_EMAIL_KEY=<your access key>
```

Do not commit a real key. Because the name starts with `NEXT_PUBLIC_`, the value is built into the site, so rebuild after you change it.

See [docs/contact-form.md](docs/contact-form.md) for the contact form provider, the key, and how the form behaves.

The committed `.env.development` and `.env.production` files also define this variable. `.env.local` overrides them on your machine.

Optionally set `NEXT_PUBLIC_SITE_URL` to override `site.url` from `src/site.config.ts` at build time (for example on a preview deployment). When it is unset or blank, the value in `src/site.config.ts` is used.

## Site settings

Site-wide settings live in `src/site.config.ts`. The person's content (profile, bio, jobs, projects and contact details) lives in `src/content/`. See [Customize](#customize).

| Setting | What it controls |
|---|---|
| `site.name` | The site name. Also used as the site title when `seo.title` is empty, and on the social preview image. |
| `site.url` | The public address of the deployed site (for example `https://example.com`). Overridden by `NEXT_PUBLIC_SITE_URL` when that is set. Used for canonical, Open Graph and Twitter URLs, `sitemap.xml` and `robots.txt`. If it is empty or invalid, `http://localhost:3000` is used instead. |
| `site.logo` | The logo image and its alt text. |
| `resume` | The resume file path and the name used when it is downloaded. |
| `navigation` | The nav links: label, path and the section each link belongs to. |
| `sections` | On/off switches for `about`, `experience`, `projects`, `articles`, `contact` and `styleGuide`. A section set to `false` hides its nav item and its home-page links, and its route returns HTTP 404 with the not-found page. A switched-off section is also left out of `sitemap.xml`. `styleGuide` controls the demo page at `/StyleGuide`, which is on by default and not linked from the nav; set it to `false` before going live if you don't want it public. |
| `copy` | UI text and button labels, such as "Download Resume" and the availability messages. |
| `contactForm.endpoint` | The URL the contact form posts to. The access key is read from the environment variable above, not from this file. |
| `seo` | `title`: the site title, shown after each page title. `description`: the site description, used as the site-wide description, on the social preview image and in JSON-LD. `ogImage`: optional path or URL of a custom social preview image; leave it empty to use the generated 1200x630 card. |
| `analytics` | Analytics provider and ID. Placeholders for now. |

Never put keys or other secrets in `src/site.config.ts`.

## Lowercase URLs

The proxy in `src/proxy.ts` redirects the lowercase paths `/aboutme`, `/experience`, `/projects`, `/projects/:slug`, `/contact`, `/articles` and `/styleguide` to the canonical PascalCase routes with a permanent HTTP 308 redirect, keeping the query string. `next.config.ts` sets `skipTrailingSlashRedirect: true`, so the proxy also handles trailing slashes: a lowercase alias with a trailing slash (for example `/aboutme/`) goes straight to `/AboutMe` in one 308, and any other path with a trailing slash (for example `/AboutMe/`) drops the slash in one 308. The proxy compares the path exactly, so the canonical routes are never redirected. These redirects are not configured in `next.config.ts`, because Vercel's edge matches `next.config.ts` redirect sources case-insensitively and would send each canonical route to itself in a loop. Paths in any other casing (for example `/ABOUTME`) return the not-found page.

Paths with repeated slashes (for example `/AboutMe//` or `/aboutme//`) are redirected by Next.js itself, and by Vercel's CDN, with a 308 to the path with single slashes before the proxy runs. A trailing `//` therefore becomes a single trailing slash first (`/AboutMe//` to `/AboutMe/`), and the proxy then removes that slash (`/AboutMe`), so these paths take two hops. The proxy would collapse them in one 308 if it received them, but no app-level setting lets it run first (#405).

## SEO and metadata

- The root layout exports site-wide metadata built by `src/app/_utilities/metadata.ts` from `site.name`, `site.url` and `seo` in `src/site.config.ts`.
- Each page sets its own title and description in its `page.tsx` (see `pageSeo` in `src/app/_utilities/metadata.ts`). Page titles follow the pattern `Page | seo.title`.
- The root layout also renders JSON-LD (`WebSite` and `Person`) built from `src/site.config.ts` and `src/content/`.
- `src/app/icon.svg` and `src/app/apple-icon.png` are neutral placeholder icons. Replace them to use your own.

## Customize

To change the persona, edit only these files and the persona asset folder:

| File | What to change |
|---|---|
| `src/site.config.ts` | Site name, site URL, logo, resume path and download name, navigation, section switches, UI copy, contact form endpoint, SEO and analytics. |
| `src/content/persona.ts` | Name, headline, availability, public profile URL, About text, skills and portrait, contact email, social links, and the optional home hero aside (`heroAside`). |
| `src/content/experience.ts` | Jobs on the Experience page. |
| `src/content/projects.ts` | Featured projects and other projects, including case studies and image paths. |
| `src/content/testimonials.ts` | Testimonials (shown when `testimonials.enabled` is true in `src/site.config.ts`). |
| `public/persona/` | Persona images, the logo (`logo_mark.svg`) and the resume (`Resume.pdf`). |

You do not need to edit `src/content/index.ts` (it only re-exports the files above) or `src/content/assets.ts` (image paths; change it only to point at renamed image files). Pages, components and tests read the persona from these files, so changing them does not require changes anywhere else. The old `/Resume.pdf` link redirects permanently to `resume.path` in `src/site.config.ts`. Secrets such as the contact form key go in `.env.local`, never in these files.

## Content customization

- `src/content/persona.ts`: name, headline, about text, skills, contact email and social links. Jobs, projects and testimonials are in the other `src/content/` files.
- About page (optional): `aboutMe.positioning`, `aboutMe.leadLine`, `aboutMe.highlights` (value/label cards), `aboutMe.focusAreas` (title/description cards), `aboutMe.frameworks` and `aboutMe.cloudDevOps` (extra skill groups). Any of these left out or empty is omitted from the page, with no empty frame. The subtitle under "About" comes from `aboutMe.positioning` when set, otherwise from `copy.aboutSubtitle` in `src/site.config.ts`.
- Experience page (optional): each job in `src/content/experience.ts` can set `logo` (a 32px company badge; otherwise a monogram of the company initials is shown), `duration` (overrides the duration calculated from `Tenure`), `impact` (a highlighted callout) and `stack` (role-specific tags). Durations are calculated for clean closed ranges such as `August 2022 - November 2024` and for `Present` roles at build time for the first render, then recalculated in the browser with the current date after the page loads; inconsistent ranges such as `February - August 2022` show the dates only. `copy.experienceSummary` in `src/site.config.ts` adds an optional one-line summary under the "Experience" heading, and `copy.previousRole`, `copy.nextRole` and `copy.impact` set the panel labels. Any optional field left out or empty is omitted.
- Project screenshots: use 16:10 images (the carousel frame is `aspect-[16/10]`) and give each slide unique, descriptive alt text. Screenshots are optional; a project with no images shows a clean fallback instead of a broken image.
- Home hero (optional): `heroAside` in `src/content/persona.ts` can show an "At a glance" card (`kind: "glance"` with label/value rows) or a 4:5 portrait (`kind: "portrait"`) in the right half of the desktop hero. It is unset by default, which keeps the hero a single full-width column.
- `public/persona/`: images used by the content, the logo (`logo_mark.svg`) and the resume (`Resume.pdf`). Replace a file with one of the same name, or change its path in `src/content/assets.ts` or `src/site.config.ts`.

## Theme customization

- Colors are defined as CSS custom properties in `src/app/_styles/theme.css`: `--bg-page`, `--bg-surface`, `--text-primary`, `--text-muted`, `--border`, `--accent`, `--accent-hover`, `--on-accent`, `--font-sans`, `--radius-sm`, `--radius-md` and `--radius-lg`. Light values are set on `:root`, and dark values are set under `.dark`.
- Dark mode uses the `class` strategy. Visitors switch themes with the toggle in the navigation, and the choice follows the system setting by default.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FTeamFrostVeil%2Fcommercial-dev-portfolio&env=NEXT_PUBLIC_CONTACT_FORM_EMAIL_KEY&envDescription=Access%20key%20for%20the%20contact%20form.%20See%20the%20Environment%20variables%20section%20of%20the%20README.)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/TeamFrostVeil/commercial-dev-portfolio)

The buttons deploy a copy of this repository to your own Vercel or Netlify account. The Vercel button asks for the `NEXT_PUBLIC_CONTACT_FORM_EMAIL_KEY` value during setup. On Netlify, add `NEXT_PUBLIC_CONTACT_FORM_EMAIL_KEY` under the site's environment variables, then trigger a new deploy so the value is built into the site.

On [Vercel](https://vercel.com/):

1. Import the repository into Vercel.
2. Keep the default Next.js build settings (`npm run build`).
3. Add `NEXT_PUBLIC_CONTACT_FORM_EMAIL_KEY` under the project's environment variables.
4. Deploy.

Other hosts work with the defaults: run `npm run build`, then `npm run start`, with Node.js 24 and the environment variable set before the build.

## Project structure

```
src/content/            Person's content (persona, experience, projects, testimonials)
public/persona/         Persona images, logo and Resume.pdf
src/site.config.ts      Site-wide settings
src/app/
  layout.tsx            Root layout: theme, header and footer
  page.tsx              Home page
  not-found.tsx         Not-found (404) page
  sitemap.ts            /sitemap.xml: home plus the sections that are switched on
  robots.ts             /robots.txt, with the sitemap link
  icon.svg              Favicon (neutral </> mark)
  apple-icon.png        180x180 app icon
  opengraph-image.tsx   Generated social preview image
  twitter-image.tsx     Generated Twitter preview image
  error.tsx             Error page
  (public)/             AboutMe, Experience, Projects, Articles, Contact and StyleGuide routes
  _components/          Shared UI: header, navigation, footer, containers
  _features/            Page sections
  _models/              TypeScript types
  _utilities/           Helpers, including metadata.ts and structuredData.ts (JSON-LD)
  _styles/              Global styles
```

## Credit and Collaboration(s)

### Hover Underline Animation

[30 Seconds of code](https://www.30secondsofcode.org/css/s/hover-underline-animation)

## Documentation & Support

- [Support & FAQ](./docs/support.md) — setup, customization, deployment troubleshooting, and support scope
- [Changelog](./CHANGELOG.md) — release history
- [Contact form setup](./docs/contact-form.md) — Web3Forms configuration
- [Analytics setup](./docs/analytics.md) — opt-in Plausible, Umami, and GA4 setup

## License

Copyright (c) 2026 Ayris and Company LLC. This template is provided under a commercial single-site, no-resale license: you may use, modify, and deploy it for one personal or single-client portfolio website, but you may not resell, redistribute, sublicense, publish it as open source, or package it as a competing template or theme. See [LICENSE](./LICENSE) for the full terms.
