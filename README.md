# Kids Shorts Discovery & Publishing Platform

MVP admin platform to discover children-friendly topics, use **licensed** stock footage, produce original educational vertical Shorts, human-review them, and publish to YouTube.

## Documentation (start here)

Full specifications live in **[docs/](./docs/README.md)** (PRD, architecture, tasks, API, security, and more).

**Phase 1 engineering focus:** discovery engine + rights registry (see [docs/TASKS.md](./docs/TASKS.md) Week 2).

## MVP defaults

- Age band: 3–6
- Theme: animals + basic learning
- Language: English
- Footage: Pexels + Pixabay

## Compliance

This project does **not** support reposting arbitrary viral videos or bypassing platform terms. Publication requires verified rights and explicit human approval.

## Monorepo layout

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) §2.

```
apps/web                 Next.js admin UI
apps/api                 NestJS REST API + worker entry
packages/shared          Shared enums and API types
packages/db              TypeORM entities & migrations
packages/ffmpeg-scripts  Render presets for workers
workers/                 Pointer to apps/api/src/workers
docker/                  Compose + Dockerfiles
docs/                    Documentation index
scripts/                 WSL helper scripts
```

Package manager: **pnpm** 9.x (`packageManager` field in root `package.json`).

## WSL2 Ubuntu (recommended on Windows)

Run the full stack (frontend, API, worker, Postgres, Redis, MinIO) from **Ubuntu on WSL2**:

```bash
cd ~/projects/kid-shorts-discovery   # or /mnt/d/researching/kid-shorts-discovery
./scripts/wsl-check.sh
pnpm install
./scripts/wsl-docker-full.sh
```

- **All-in-Docker:** `./scripts/wsl-docker-full.sh` (same as `pnpm run docker:up`)
- **Hybrid dev:** `./scripts/wsl-dev-hybrid.sh` (infra in Docker, hot-reload API + web on the host)

Full steps, Docker Desktop integration, and troubleshooting: **[docs/WSL.md](./docs/WSL.md)**.

## Local development

### Prerequisites

- Node.js ≥ 20
- pnpm 9 (optional globally; see **pnpm not found** below)
- Docker (for Compose stack or `docker:infra`)

### Setup

```bash
cp .env.example .env
npm run install:deps
npm run build
```

Use **`npm run install:deps`** (pnpm workspace install). Plain `npm install` at the root does not install `apps/web` dependencies.

(`install:deps` uses the repo’s bundled pnpm via `npx`.)

### Run apps (host)

```bash
npm run dev          # API + web together
npm run dev:api      # http://localhost:5000/api/v1
npm run dev:web      # http://localhost:4200
```

With only infrastructure in Docker:

```bash
npm run docker:infra
pnpm run db:migrate
pnpm run db:seed
npm run dev
```

If `pnpm` is on your PATH, you can use `pnpm install` / `pnpm dev` instead.

### pnpm not found (Windows PowerShell)

Global `pnpm` is often installed but not on PATH. Use any of these:

**Option A — npm scripts (recommended):** from repo root, `npm run dev` (uses `node_modules/.bin/pnpm` after install).

**Option B — one-off npx:**

```powershell
npx pnpm@9.15.0 install
npx pnpm@9.15.0 run dev
```

**Option C — fix PATH for this session:**

```powershell
$env:Path += ";$env:APPDATA\npm"
pnpm run dev
```

**Option D — permanent PATH:** add `%APPDATA%\npm` to your user **Path** environment variable, then restart the terminal (or Cursor).

Temporary health check: `GET http://localhost:5000/api/v1/health`

**Local traces (optional):** with `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318` in `.env`, start Jaeger with infra (`npm run docker:infra` or `npm run docker:infra:fallback` if MinIO pulls fail on quay.io), then open [http://localhost:16686](http://localhost:16686) and search service `kid-shorts-api` (or `kid-shorts-worker` for the worker).

Dev login (after seed): `editor@kid-shorts.local` / `DevPassword123!` — see [packages/db/README.md](./packages/db/README.md).

### Quality

```bash
pnpm run ci          # lint + format + typecheck + build (matches GitHub Actions)
pnpm typecheck
pnpm lint
pnpm format:check
```

### CI/CD

GitHub Actions: **CI** on every PR, **Docker** build on `main`, **CD** to GHCR on version tags. See [docs/CI.md](./docs/CI.md).

## Docker Compose

From repo root (requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine):

```bash
# Full stack (postgres, redis, minio, api, worker, web)
npm run docker:up

# Infrastructure only (run api/web on host with npm run dev)
npm run docker:infra
```

| Service       | Host port                                                           | Notes                              |
| ------------- | ------------------------------------------------------------------- | ---------------------------------- |
| web (Docker)  | [localhost:4201](http://localhost:4201)                             | Admin UI (4200 = local `pnpm dev`) |
| api           | [localhost:5000/api/v1/health](http://localhost:5000/api/v1/health) | REST API                           |
| postgres      | 5433 (→ container 5432)                                             | user/db/password: `kid_shorts`     |
| redis         | 6379                                                                |                                    |
| minio API     | 9000                                                                | S3-compatible                      |
| minio console | [localhost:9001](http://localhost:9001)                             | login `minio` / `minio12345`       |

Stop containers: `npm run docker:down`

Worker image includes **ffmpeg** and **ffprobe**; `docker compose logs worker` should show version lines on startup.

The API container runs **migrations and dev seed** on startup (`docker/docker-entrypoint-api.sh`).

## Database migrations and seed

Requires `DATABASE_URL` (from `.env` or Compose):

```bash
pnpm run db:migrate
pnpm run db:seed
```

## Status

Week **1.4** API skeleton (health, audit helper, exception filter) is in place. Next: Week 2 discovery + rights.
