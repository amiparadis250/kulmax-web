# KulMax website (Next.js)

Next.js 16 (App Router) + Tailwind CSS 3 + shadcn/ui (new-york). Customer data lives in a local
SQLite file through Node's built-in `node:sqlite`, so Node 22.5 or newer is required.

```bash
cp .env.example .env   # set ADMIN_EMAIL / ADMIN_PASSWORD (and SITE_URL in production)
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

## Layout

| Path | What it is |
| --- | --- |
| `src/app/` | Routes: pages, `sitemap.ts`, `robots.txt/route.ts`, and the `api/` route handlers |
| `src/app/api/db/[...path]/route.ts` | REST API for records and auth (`/api/db/collections/...`) |
| `src/app/api/db/events/route.ts` | Server-sent change notices for live portal updates |
| `src/lib/db.server.ts` | SQLite store, collection schemas, access rules, password auth |
| `src/lib/db-client.ts` | Browser client for `/api/db`; the session token is kept in localStorage |
| `src/components/ui/` | shadcn/ui components (`npx shadcn@latest add <name>` adds more) |
| `data/kulmax.db` | The database file (`DB_PATH` overrides it) |

The portal and tracking pages check the session in the browser (`components/portal/portal-gate.tsx`),
so no user-specific HTML is ever rendered on the server.
