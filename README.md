# WebDoorstep

Website for **WebDoorstep**, a web design studio for small businesses worldwide.

Built with **Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · MySQL (Prisma)**.

## Features

**Public site**

- Home: headline offer, how it works (design → develop → test → deploy), packages (free fixed-price quote, no public prices, 2 months of maintenance included, optional ongoing care), latest projects, worldwide section, approved reviews, contact.
- `/projects` and `/projects/[slug]`: projects added from the admin panel, with a "Sample" label where set.
- `/reviews`: approved reviews with average rating, plus a form anyone can use. New reviews stay hidden until the admin approves them.
- `/contact`: contact form (saved to the admin panel), WhatsApp, phone and email.
- Mobile menu, floating WhatsApp button, spam honeypot and rate limiting on forms.

**Admin panel** (`/admin`, single admin login)

- Dashboard with new messages and reviews waiting.
- Projects: add (with cover image upload), edit, hide/show, reorder, delete.
- Reviews: approve, reject, unpublish, delete.
- Messages: full sender details, reply by email or WhatsApp (pre-filled), mark replied / unread / archived, private notes, delete.

## Run locally

```bash
npm install
cp .env.example .env          # then fill in the values
npm run hash-password -- "your-strong-password"   # paste the output into ADMIN_PASSWORD_HASH
npx prisma migrate deploy     # creates the tables
npm run dev                   # http://localhost:3000  (admin at /admin)
```

## Deploy for free (Cloudflare Workers)

1. **Database:** create a free MySQL-compatible cluster on [TiDB Cloud](https://tidbcloud.com) (Starter) and copy the Prisma connection string (with `?sslaccept=strict`). On Cloudflare the app talks to TiDB over HTTPS with TiDB's serverless driver.
2. **Website:** in the [Cloudflare dashboard](https://dash.cloudflare.com) open _Workers & Pages → Create → Import a repository_ and pick this repository.
   - Build command: `npm run cf-build` (creates/updates the tables, then builds)
   - Deploy command: `npx wrangler deploy`
   - Preview command (non-production branches): `npx wrangler preview` — uses the `previews` block in `wrangler.jsonc`. Put preview passwords and database URLs in the dashboard's _Previews Base_ tab as **Secrets**, never as plain variables.
3. Add `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`) and `SESSION_SECRET` twice: as **build variables** (the build runs migrations) and as **variables and secrets** of the Worker (used at runtime).
4. When you buy a domain, add it under the Worker's _Settings → Domains & Routes_.

Pages that show projects and reviews are rendered on demand and kept in Cloudflare's edge cache for about a minute (see `edge-cache.mjs` and `worker.mjs`), so they open instantly and admin changes show up within about a minute. `wrangler.jsonc` points at `worker.mjs`, which wraps the generated OpenNext worker, so run the build before `wrangler deploy`.

`netlify.toml` is kept so the old Netlify deploy keeps working until it is switched off.

## Quality, security and monitoring

TypeScript strict mode, ESLint, Prettier (Tailwind class sorting), Husky pre-commit hooks, Zod validation,
Pino logging, Sentry, Upstash rate limiting, nightly encrypted backups, CodeQL, SonarQube, Dependabot,
OWASP ZAP, Vitest and Playwright, all run by GitHub Actions. Setup steps and the keys each service needs
are in [docs/production-setup.md](docs/production-setup.md).

```bash
npm run check      # types, lint, formatting, unit tests
npm run test:e2e   # end-to-end tests on desktop and iPhone
```

## Changing contact details

Edit `src/lib/site.ts` (phone, WhatsApp, email).
