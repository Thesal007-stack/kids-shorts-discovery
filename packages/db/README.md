# @kid-shorts/db

PostgreSQL schema via **TypeORM** entities and migrations.

- Entity definitions: `src/entities/`
- Migrations: `src/migrations/` (added in Week 1.3)
- Consumed by `apps/api` (canonical state) and optionally workers

See [DATABASE.md](../../docs/DATABASE.md) and [ARCHITECTURE.md](../../docs/ARCHITECTURE.md) §2.

## Commands

From repo root (requires `DATABASE_URL` in environment or `.env`):

```bash
pnpm run db:migrate
pnpm run db:seed
```

Dev seed users (password `DevPassword123!`):

| Email                     | Role     |
| ------------------------- | -------- |
| admin@kid-shorts.local    | admin    |
| editor@kid-shorts.local   | editor   |
| reviewer@kid-shorts.local | reviewer |

Docker `api` service runs migrations and seed on startup before serving.
