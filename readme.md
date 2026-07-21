# Wizard School — Fullstack Learning Project

A fullstack CRUD app built to learn backend development and deployment, as
part of a 3-month roadmap to become a fullstack + applied-AI developer.

**Live app:** https://wizard-school-lovat.vercel.app/
**Backend API:** https://wizard-school-production.up.railway.app/api/houses

> Names in this project (houses, spells, etc.) are original, not the
> trademarked Hogwarts universe — inspired by it, safe to keep public.

---

## Stack

- **Frontend:** Next.js (App Router) + TypeScript — deployed on Vercel
- **Backend:** Express + TypeScript, run via `tsx` — deployed on Railway
- **Database:** PostgreSQL, accessed via Prisma ORM — hosted on Railway
- **Local dev database:** Postgres in Docker

---

## Data model

- `House` — has many `Student`
- `Student` — belongs to a `House`, has many learned `Spell`s (via join table)
- `Spell` — has many `Student`s who've learned it
- `SpellCast` — join table between `Student` and `Spell`, with `masteryLevel`
  and `learnedAt`, so it's a proper many-to-many with extra data, not just
  a flat join

---

## Project structure

```
wizard-school/
├── client/           Next.js frontend (deployed to Vercel, root dir: /client)
├── server/           Express API (deployed to Railway, root dir: /server)
│   ├── index.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   └── generated/    Prisma client output (gitignored, regenerated on install)
└── README.md
```

Note: Prisma lives _inside_ `server/`, not at the project root. This was a
deliberate fix — see "Challenges" below for why.

---

## Local setup

```bash
# 1. Start local Postgres
docker run --name wizard-db -e POSTGRES_PASSWORD=devpassword \
  -e POSTGRES_DB=wizarddb -p 5433:5432 -d postgres

# 2. Add a .env inside server/
# server/.env
DATABASE_URL="postgresql://postgres:devpassword@localhost:5433/wizarddb"

# 3. Install and set up the backend
cd server
npm install
npx prisma generate --schema=./prisma/schema.prisma
npx prisma migrate dev --name init --schema=./prisma/schema.prisma
npx tsx prisma/seed.ts
npm run dev            # runs on http://localhost:4000

# 4. In a separate terminal, run the frontend
cd client
npm install
npm run dev             # runs on http://localhost:3000
```

Both servers need to be running at the same time for the frontend to
successfully fetch data.

---

## Deployment

- **Backend + DB → Railway.** Two services in one project: the Express app
  (root directory set to `/server`) and a managed Postgres instance.
  `DATABASE_URL` is set on the backend service by referencing the Postgres
  service's own variable.
- **Frontend → Vercel.** Root directory set to `/client`. One environment
  variable: `NEXT_PUBLIC_API_URL`, pointing at the Railway backend's public
  domain (must include `https://`).
- **Migrations against production** are run manually from a local machine,
  by temporarily overriding `DATABASE_URL` to Railway's _public_ Postgres
  URL (not the internal `.railway.internal` one, which only Railway's own
  services can reach):
  ```bash
  DATABASE_URL="<railway public db url>" npx prisma migrate deploy --schema=./prisma/schema.prisma
  ```

---

## Challenges hit along the way (and what they taught)

Documenting these because working through them was most of the actual
learning — not the CRUD routes themselves.

**1. Prisma 7 breaking change.** Prisma 7 removed support for putting
`url = env("DATABASE_URL")` directly in `schema.prisma`, requiring a new
`prisma.config.ts` file instead. Fixed by pinning to Prisma 6, since the
new config system added complexity irrelevant to learning backend basics.

**2. `ts-node` bug.** A `ts-node` version fetched fresh via `npx` threw
an internal config-loading error unrelated to any code written here.
Switched to `tsx`, a more modern, more reliable TypeScript runner, for
both the seed script and the dev server.

**3. Strict TypeScript config friction.** `npx tsc --init` generated a
config with `verbatimModuleSyntax` and `exactOptionalPropertyTypes`
enabled — stricter than needed for a project this size. Caused several
rounds of type errors around:

- type-only imports (`import type { Request, Response }`)
- `req.query` and `req.params` values being typed as
  `string | string[] | undefined`, needing an explicit narrowing helper
- optional object properties needing to be omitted entirely (via spread)
  rather than explicitly set to `undefined`

Lesson: default `tsc --init` output favours strictness aimed at
long-lived, team-maintained codebases. For a fast-moving personal
project, it's reasonable to relax some of these settings rather than
fight them — strictness earns its cost more over months of
maintenance than during first-pass building.

**4. Folder restructuring broke path assumptions.** Moving Prisma and
`.env` into `server/` (needed for Railway, which only deploys the
directory set as "root directory") broke several relative paths that had
been working by coincidence:

- `dotenv.config()` was imported but never actually _called_ — importing
  a package doesn't run it
- The generated Prisma client's `output` path and the import path in
  `index.ts` needed to agree, and both needed to change after the move
  (`../generated/prisma` → `./generated/prisma`)
- Node's module resolution under `nodenext` needs explicit file
  extensions on relative imports (`index.js`, even though the source is
  TypeScript — this refers to the compiled output, not the source file)

**5. Monorepo deployment on Railway.** Railway only deploys whatever
directory is set as a service's "root directory" — meaning any files
outside that folder (like a `prisma/` folder sitting at the project root)
simply don't exist in the deployed environment. Fixed by moving Prisma
fully inside `server/`, so the backend service is self-contained.

**6. Railway internal vs. public database URLs.** Railway gives each
Postgres instance two connection strings: an internal one
(`*.railway.internal`), reachable only from other services running inside
Railway's network, and a public one, reachable from anywhere (e.g. a local
machine running a migration). Using the internal URL from a local terminal
fails with a connection error — not a credentials problem, just the wrong
network entirely.

**7. Production database had no tables.** After deploying the backend
successfully, `/api/houses` still failed — with `the table House does not
exist`. Migrations had only ever been run against the local Docker
database; deploying code doesn't automatically create tables in a new
database. `prisma migrate deploy` had to be run manually once against
Railway's Postgres.

---

## Roadmap — what's next

This project is Month 1 of a 3-month plan (backend fundamentals →
applied AI → portfolio polish). Next steps:

- [ ] Real auth (password hashing, login) for student enrollment
- [ ] Full CRUD UI in the frontend (not just the houses list)
- [ ] **AI Sorting Hat** — a conversational quiz using an LLM API with
      structured JSON output, assigning a `houseId` to a student based on
      their answers. This is the Month 2 milestone: applied AI product
      engineering, not just CRUD.
