# Coordination System

A reporting and coordination platform for organisations that track work across several sectors (for example health, education, agriculture). Field officers submit updates; administrators review them, search across everything and export reports; the public sees a bulletin of approved updates.

## Features

- **Officer portal:** each officer submits updates for their sector, with title, description, location and priority
- **Configurable sectors:** each sector defines its own extra fields (stored as a JSON schema), so new sectors need no code changes
- **Admin review:** approve or reject updates, search and filter across all sectors
- **Reports:** export to PDF (jsPDF) and Excel (SheetJS)
- **Public bulletin** of approved updates
- Login with role-based access (admin, officer)

## Tech stack

Next.js (App Router) · TypeScript · Prisma · PostgreSQL · Radix UI · Tailwind CSS · jsPDF · SheetJS

## Run it

```bash
npm install
echo "DATABASE_URL=postgresql://..." > .env
npx prisma migrate dev
npm run dev
```

Built by [Preston](https://github.com/jswithpreston) at [Prestron](https://prestron.com).
