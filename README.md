# Purvi Aerospace LLC — purviaero.com

Website and brand system for **Purvi Aerospace LLC**: aviation consumables, chemicals and spares, UAE.

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript. Fully static except the RFQ endpoint. Deploys to Vercel with zero config.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build check
```

## Where to edit things

| What | File |
| --- | --- |
| Company details, emails, phones, licence no., TRN, certs (**all placeholders**) | `lib/site.ts` |
| Product catalogue (products, specs, pack sizes, DG/shelf-life flags) | `lib/catalog.ts` |
| Email signature template | `lib/signature.ts` (generator UI at `/brand#signatures`) |
| Colours, fonts, design tokens | `app/globals.css` (`@theme`) |

### Placeholders
Any value set to `null` in `lib/site.ts` is **pending**. Public pages show a graceful fallback ("Available on request", "Opening soon").
To review every pending slot, deploy a preview with `NEXT_PUBLIC_SHOW_PLACEHOLDERS=1`: each one is then highlighted in amber as `[TRADE_LICENCE]` etc.
The live checklist is at **`/brand#pending`**.

## RFQ form → email

The RFQ form posts to `/api/rfq`, which sends a formatted email through [Resend](https://resend.com).

1. Create a Resend account, verify the `purviaero.com` domain (adds SPF/DKIM DNS records).
2. In Vercel → Project → Settings → Environment Variables, add:
   - `RESEND_API_KEY`
   - `RFQ_TO_EMAIL` (default `rfq@purviaero.com`)
   - `RFQ_FROM_EMAIL` (e.g. `Purvi Aerospace LLC RFQ Desk <rfq-desk@purviaero.com>`)

Without a key the form still works: it opens the visitor's email client with the RFQ pre-filled. AOG-flagged requests go to `aog@`.

## Brand assets

All logos are vector outlines generated from code. No font files are needed to display them.

```bash
node scripts/globe_land.mjs   # gold globe land outline (from world-atlas) → brand-src/concepts/v5
py scripts/make_logo.py       # SVG logos, mark, monogram, OG image, business cards → public/brand, lib/logo*.json  (needs: pip install fonttools)
npm run brand                 # rasterise to PNG (email logos, app icons, OG image)
node scripts/build-land-dots.mjs  # regenerate hero-globe land dots (rarely needed)
```

- Guidelines & downloads: `/brand`
- Editable A4 letterhead (print → PDF): `/brand/letterhead`
- Email signatures (copy into Gmail/Outlook): `/brand#signatures`
- Files: `public/brand/` (SVG), `public/brand/png/`, `public/brand/email/`

The logo is the PA monogram with the gold globe (approved 2026-11-10; master artwork in `brand-src/logo-final/`, built by `scripts/logo_final.py`). It always sits on white, so the whole site is white.

Fonts: Archivo (display, and the logo's PURVI), Inter (body), JetBrains Mono (data) and Manrope (the logo's tagline), all SIL OFL via Google Fonts.

## Landing intro (Remotion)

First-time visitors get a ~5 s "From the hub" film on white: a gold dotted globe turns to the UAE and flights launch to cities across Europe, Africa and Asia, then the globe settles into the logo, the logo builds piece by piece and the view flies through its orbit onto the page. It plays once per browser session, can be skipped (button or Esc) and is never shown to people with reduced motion turned on.

- The film: `remotion/PurviIntro.tsx` (one composition; lays itself out for any screen size)
- On the site: `components/Splash.tsx` → `components/intro/IntroPlayer.tsx` (`@remotion/player`, loaded only when the intro plays)

```bash
npm run motion          # Remotion Studio at http://localhost:3100: scrub, tweak, preview
npm run motion:render   # MP4s for social: out/purvi-intro.mp4 (16:9) and out/purvi-intro-vertical.mp4 (9:16)
```

Remotion is free for individuals and companies of up to 3 people; larger companies need a [company licence](https://www.remotion.dev/license).

## Deploy (GitHub → Vercel)

1. Push this repo to GitHub.
2. Vercel → *Add New Project* → import the repo → Deploy (framework auto-detected).
3. Vercel → Project → *Domains* → add `purviaero.com` and `www.purviaero.com`, then update DNS at your registrar as Vercel instructs.
   **Moving the domain only changes the website.** Email MX records stay where they are, so `rfq@` / `info@` keep working.
4. Every push to `main` deploys to production. Every other branch or PR gets its own preview URL.

Legacy URLs from the previous site (`/consumables`, `/spares`, `/aog`, `/about`, `/contact`, `/consumables#lubricants`…) are all preserved.
