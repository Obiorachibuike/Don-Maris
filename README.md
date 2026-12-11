# Don-Maris

E-commerce storefront for phone accessories and repair parts (Next.js 15 + MongoDB).

## Getting started

```bash
npm install
npm run dev        # http://localhost:9002
```

### Environment

Configuration lives in `.env.local` (gitignored). The important variables:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (defaults to the local dev DB below) |
| `JWT_SECRET` | Secret used to sign session cookies |
| `EMAIL_SERVER_USER` / `EMAIL_SERVER_PASSWORD` | SMTP credentials for verification/reset emails |
| `PAYSTACK_*`, `FLW_*`, `OPAY_*` | Payment provider keys |
| `GEMINI_API_KEY` | Google AI key for the product chat / recommender |

Without SMTP or a Gemini key the app still works: emails fall back to logging
their links (and auto-verifying accounts in development), and the AI features
fall back to catalogue-driven answers.

### Local database

For sandboxed/offline development a small MongoDB-compatible server is
included:

```bash
node .data/tools/mongo-lite.mjs --port 27017 --dbdir .data/db
```

It speaks the MongoDB wire protocol (enough for Mongoose/CRUD), persists data
as Extended JSON under `.data/db/`, and is what `MONGODB_URI` in
`.env.local` points at. Point `MONGODB_URI` at a real MongoDB instead if you
have one.

### Seed data

```bash
curl http://localhost:9002/api/seed
```

Creates demo users, products and orders. Demo logins (password `password123`):

- `alex@donmaris.com` — admin
- `olivia.martin@email.com` — customer

## Scripts

- `npm run dev` — dev server on port 9002
- `npm run build` / `npm start` — production build
- `npm run typecheck` — TypeScript check
