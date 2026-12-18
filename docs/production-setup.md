# Production setup: monitoring, security and testing

Everything below is already wired into the code. Each service is **off until you add its key**, so the
site keeps working while you set them up one by one. You can sign in to every platform with your
existing Google account ("Continue with Google"); no new Gmail is needed.

Where to put keys:

- **Cloudflare Worker** (runtime): dashboard → Workers & Pages → `cometfront` → Settings → Variables and Secrets.
- **Cloudflare build** (build time): same Worker → Settings → Build → Variables and secrets.
- **GitHub** (CI and backups): repository → Settings → Secrets and variables → Actions.

## What runs where

| Area               | Tool                                                                                             | Where                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Language           | TypeScript `strict: true`                                                                        | `tsconfig.json`, `npm run typecheck`                                                       |
| Styling            | Tailwind CSS 4 + `prettier-plugin-tailwindcss`                                                   | `.prettierrc.json`, `npm run format`                                                       |
| Database           | MySQL (TiDB Cloud) via Prisma, migrations in `prisma/migrations`                                 | `src/lib/db.ts`                                                                            |
| Connection pooling | Prisma pool capped by `DATABASE_POOL_SIZE` (direct MySQL); TiDB pools on its side for Cloudflare | `src/lib/db-url.ts`                                                                        |
| Backups            | Nightly encrypted `mysqldump`                                                                    | `.github/workflows/db-backup.yml`, `scripts/backup-db.sh`                                  |
| Logging            | Pino JSON logs → Cloudflare Workers Logs                                                         | `src/lib/logger.ts`                                                                        |
| Errors             | Sentry (browser, server, Worker)                                                                 | `src/instrumentation*.ts`, `worker.mjs`                                                    |
| Uptime             | UptimeRobot or Better Stack → `/api/health`                                                      | `src/app/api/health/route.ts`                                                              |
| SAST               | GitHub CodeQL (every push + weekly), SonarQube Cloud / self-hosted                               | `.github/workflows/codeql.yml`, `sonar-project.properties`, `docker-compose.sonarqube.yml` |
| Lint               | ESLint (`eslint-config-next`)                                                                    | `eslint.config.mjs`                                                                        |
| Git hooks          | Husky + lint-staged (ESLint, Prettier, TypeScript before each commit)                            | `.husky/pre-commit`                                                                        |
| Input validation   | Zod on every form, login and admin action                                                        | `src/lib/validation.ts`                                                                    |
| Dependencies       | Dependabot + `npm audit` in CI                                                                   | `.github/dependabot.yml`                                                                   |
| DAST               | OWASP ZAP baseline + Mozilla Observatory, weekly                                                 | `.github/workflows/security-scan.yml`                                                      |
| Headers            | CSP, HSTS, X-Frame-Options and more                                                              | `next.config.ts`                                                                           |
| Rate limiting      | Upstash Redis (`@upstash/ratelimit`) on contact, review, login, health                           | `src/lib/rate-limit.ts`                                                                    |
| Unit tests         | Vitest                                                                                           | `tests/unit`, `npm test`                                                                   |
| E2E tests          | Playwright on desktop Chrome + iPhone Safari with a real MySQL                                   | `tests/e2e`, `npm run test:e2e`                                                            |
| CI                 | GitHub Actions: types, lint, format, unit, audit, build, E2E, Cloudflare build                   | `.github/workflows/ci.yml`                                                                 |

## Sign-ups and keys (do these in order)

### 1. Sentry (error monitoring) — free Developer plan

1. Go to <https://sentry.io/signup/> → **Continue with Google**.
2. Create a project: platform **Next.js**, name `webdoorstep`. Copy the **DSN** it shows.
3. Cloudflare **Worker** variables: add secret `SENTRY_DSN` = the DSN.
4. Cloudflare **build** variables: add `NEXT_PUBLIC_SENTRY_DSN` = the same DSN.
5. Optional, for readable stack traces: Sentry → Settings → Auth Tokens → create an org token. Add build variables
   `SENTRY_AUTH_TOKEN` (the token), `SENTRY_ORG` (your org slug, in the Sentry URL) and `SENTRY_PROJECT` = `webdoorstep`.
6. Redeploy. To test, open the site, then check Sentry → Issues after any error.

### 2. Upstash Redis (rate limiting) — free tier

1. Go to <https://console.upstash.com/> → **Continue with Google**.
2. **Create Database** → Redis, name `webdoorstep`, pick the region closest to your TiDB cluster, free plan.
3. On the database page, open the **REST API** section and copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. Add both as Cloudflare **Worker** secrets, then redeploy.

### 3. Uptime monitoring — UptimeRobot (or Better Stack), free

1. Go to <https://uptimerobot.com/> → **Sign up with Google**.
2. **New monitor** → type **HTTP(s) - Keyword**, URL `https://webdoorstep.com/api/health`
   (or your `workers.dev` address until the domain is live), keyword `"ok"`, interval 5 minutes.
3. Add a second **HTTP(s)** monitor for `https://webdoorstep.com/` (the home page).
4. Alert contacts: your email; add the UptimeRobot mobile app for push alerts.

Better Stack alternative: <https://betterstack.com/uptime> → Sign in with Google → **Create monitor** →
"URL becomes unavailable" → same health URL, check every 3 minutes.

### 4. Database backups (GitHub secrets)

1. Make up a long passphrase (for example run `openssl rand -base64 32`) and save it in your password manager.
   **Without it backups cannot be opened.**
2. GitHub → Settings → Secrets and variables → Actions → **New repository secret**:
   - `DATABASE_URL` = the same TiDB connection string the site uses.
   - `BACKUP_PASSPHRASE` = the passphrase.
3. Actions tab → **Database backup** → **Run workflow** once to check it. It then runs every night at 03:15 UTC;
   each backup is kept for 30 days under the run's **Artifacts**.
4. TiDB Cloud also keeps its own automatic daily snapshots (cluster → Backup); leave those on.

Restore: download the artifact, then
`gpg --decrypt webdoorstep-*.sql.gz.gpg | gunzip | mysql -h HOST -P 4000 -u USER -p --ssl-mode=VERIFY_IDENTITY --ssl-ca=/etc/ssl/certs/ca-certificates.crt DBNAME`.

### 5. SonarQube Cloud (code quality) — free for public repositories

1. Go to <https://sonarcloud.io/> → **Log in with GitHub** (it needs your GitHub account, not Google).
2. **+ → Analyze new project** → import organization `hamzashakeel1221` → select `launchwright`.
3. In the project: Administration → Analysis Method → turn **off** Automatic Analysis (CI runs it instead).
4. My Account → Security → generate a token. Add it to GitHub secrets as `SONAR_TOKEN`.
5. If the organization key or project key shown differ from `sonar-project.properties`, edit that file to match.

Self-hosted instead: `docker compose -f docker-compose.sonarqube.yml up -d`, then open <http://localhost:9000>.

### 6. GitHub security features (no sign-up)

Repository → Settings → **Code security**: turn on **Dependabot alerts**, **Dependabot security updates**
and **Secret scanning**. CodeQL results show under the **Security** tab after the first run.

### 7. Live security scan

Repository → Settings → Secrets and variables → Actions → **Variables** → add `LIVE_SITE_URL` =
`https://webdoorstep.com` (or your `workers.dev` address). The **Live site security scan** workflow then
runs every Monday; the ZAP report is attached to each run and the Observatory grade is in its summary.
You can also check any time at <https://developer.mozilla.org/en-US/observatory>.

## Everyday commands

```bash
npm run dev            # local site (pipe through `npx pino-pretty` for readable logs)
npm run check          # typecheck + lint + format check + unit tests
npm run test:e2e       # Playwright (needs a built site and a MySQL database, see playwright.config.ts)
npm run db:backup      # manual encrypted backup to ./backups (needs mysqldump, gpg, BACKUP_PASSPHRASE)
```
