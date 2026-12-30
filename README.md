# Coordination System

A web app for Lira District, Uganda. Officers in six sectors (electricity, roads, water, health, education, land) send updates. The district administrator publishes, returns or rejects each one. The public reads the published ones as notices.

> **Demo sign-in only.** The usernames and passwords are written in `lib/auth.ts`, shown on the sign-in page, and the session cookie is not signed. Do not put real district information in this app until real staff accounts are built.

## What it does

- **Public site:** home page, a searchable list of notices, and one page per notice. Only approved updates are ever returned by the database queries behind these pages.
- **Officers:** send an update for their own sector, see what is waiting, and correct an update the administrator sent back.
- **Administrator:** review queue (high priority first), review page with Publish / Ask for a correction / Reject, search of all updates, and reports with PDF and Excel export.
- Each sector defines its own extra fields in `lib/sectors.ts`.

## Tech

Next.js 16 (App Router, React Compiler) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 5 · PostgreSQL · Radix · lucide-react · jsPDF and SheetJS (loaded only when someone exports)

## Run it on your computer

You need Node.js 22 or newer and a **local** PostgreSQL database.

```bash
npm ci
echo "DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lira" > .env
npm run db:push     # creates the tables (the repository has no migrations folder)
npm run db:seed     # loads sample sectors and updates
npm run dev         # http://localhost:3000
```

If `npm ci` stops at the `prisma generate` step, run `npm ci --ignore-scripts` and then `npx prisma generate`.

`.env` is ignored by Git. Never run `db:push` or `db:seed` against the live database: check that `DATABASE_URL` points at your own computer first.

Demo accounts (also on the sign-in page): `admin` / `admin123`, and `electricity.officer`, `roads.officer`, `water.officer`, `health.officer`, `education.officer`, `land.officer`, each with `demo123`.

## Tests

The tests drive a real browser through the full flow: an officer sends an update, the administrator returns it, the officer corrects it, the administrator publishes it, and it appears on the public site. They also cover wrong passwords, officers opening another sector, pending updates staying private, server-side checks and paging.

They **empty and reload** their database before every run, so they only run against a local database whose name contains `test`. Anything else stops the run.

```bash
# once: create an empty local test database, for example
createdb lira_test

# every time
TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lira_test npm run test:e2e
```

The run builds the app, starts it on port 3400, and uses the Chrome installed on your computer (set `PW_CHANNEL=chromium` to use Playwright's own browser after `npx playwright install chromium`).

One test, "a made-up session cookie is rejected", is marked as an expected failure. It documents a known gap that real staff accounts will close.

## Checks before a merge

```bash
npm run lint
npx tsc --noEmit
npm run build
TEST_DATABASE_URL=... npm run test:e2e
```

Built by [Preston](https://github.com/jswithpreston) at [Prestron](https://prestron.com).
