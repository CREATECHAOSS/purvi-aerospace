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
   - `RFQ_FROM_EMAIL` (e.g. `Purvi Aerospace RFQ Desk <rfq-desk@purviaero.com>`)

Without a key the form still works: it opens the visitor's email client with the RFQ pre-filled. AOG-flagged requests go to `aog@`.

## Brand assets

All logos are vector outlines generated from code. No font files are needed to display them.

```bash
python scripts/make_logo.py   # SVG logos, mark, OG image, business cards → public/brand  (needs: pip install fonttools)
npm run brand                 # rasterise to PNG (email logos, app icons, OG image)
node scripts/build-land-dots.mjs  # regenerate hero-globe land dots (rarely needed)
```

- Guidelines & downloads: `/brand`
- Editable A4 letterhead (print → PDF): `/brand/letterhead`
- Email signatures (copy into Gmail/Outlook): `/brand#signatures`
- Files: `public/brand/` (SVG), `public/brand/png/`, `public/brand/email/`

Fonts: Sora (display), Inter (body) and JetBrains Mono (data), both SIL OFL via Google Fonts.

## Deploy (GitHub → Vercel)

1. Push this repo to GitHub.
2. Vercel → *Add New Project* → import the repo → Deploy (framework auto-detected).
3. Vercel → Project → *Domains* → add `purviaero.com` and `www.purviaero.com`, then update DNS at your registrar as Vercel instructs.
   **Moving the domain only changes the website.** Email MX records stay where they are, so `rfq@` / `info@` keep working.
4. Every push to `main` deploys to production. Every other branch or PR gets its own preview URL.

Legacy URLs from the previous site (`/consumables`, `/spares`, `/aog`, `/about`, `/contact`, `/consumables#lubricants`…) are all preserved.
