# Running the monorepo on WSL2 (Ubuntu)

Use this guide when the repo lives on **Windows** but you develop inside **WSL2 Ubuntu** (recommended for Node, Docker, and FFmpeg).

---

## Quick start (after Docker Desktop + WSL integration)

Open **Ubuntu**, then:

```bash
cd /mnt/d/researching/kid-shorts-discovery   # or ~/projects/kid-shorts-discovery

chmod +x scripts/*.sh
./scripts/wsl-check.sh
./scripts/wsl-docker-full.sh
```

| What                  | URL                                           |
| --------------------- | --------------------------------------------- |
| Admin UI (Docker)     | http://localhost:4201                         |
| API                   | http://localhost:5000/api/v1/health           |
| Postgres (host tools) | `localhost:5433`                              |
| Dev login             | `editor@kid-shorts.local` / `DevPassword123!` |

Stop: `docker compose -f docker/docker-compose.yml down` (add `-f docker/docker-compose.minio-fallback.yml` if you used the fallback).

**Hybrid (hot reload UI/API on WSL, DB in Docker):** see [§3](#3-hybrid-dev-infra-in-docker-api--web-on-the-host).

---

## 1. One-time WSL setup

### 1.1 Ubuntu + project location

1. Install [WSL2](https://learn.microsoft.com/en-us/windows/wsl/install) and Ubuntu from the Microsoft Store.
2. Open **Ubuntu** and update packages:

```bash
sudo apt update && sudo apt upgrade -y
```

3. **Where to put the repo**

| Location                                               | Pros                                     | Cons                                          |
| ------------------------------------------------------ | ---------------------------------------- | --------------------------------------------- |
| `~/projects/kid-shorts-discovery` (clone inside Linux) | Fast `node_modules`, best for `pnpm dev` | Separate copy from Windows path               |
| `/mnt/d/researching/kid-shorts-discovery`              | Same files as Windows / Cursor on `D:`   | Slower installs; occasional file-watch quirks |

For daily dev, prefer a Linux home directory clone:

```bash
mkdir -p ~/projects && cd ~/projects
git clone <your-remote-url> kid-shorts-discovery
cd kid-shorts-discovery
```

To use the existing Windows tree instead:

```bash
cd /mnt/d/researching/kid-shorts-discovery
```

### 1.2 Docker (pick one)

**A — Docker Desktop (common on Windows)**

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Settings → **Resources → WSL integration** → enable your **Ubuntu** distro.
3. In Ubuntu, verify:

```bash
docker version
docker compose version
```

**B — Docker Engine inside WSL only**

```bash
sudo apt install -y docker.io docker-compose-v2
sudo usermod -aG docker "$USER"
# log out and back in, then:
docker compose version
```

### 1.3 Node.js 20+ and pnpm

```bash
# Node 20 via NodeSource (simple on Ubuntu 22.04+)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# pnpm 9 (matches package.json)
sudo corepack enable
corepack prepare pnpm@9.15.0 --activate
node -v   # v20.x
pnpm -v   # 9.15.x
```

Optional (hybrid dev with worker on the host):

```bash
sudo apt install -y ffmpeg
ffmpeg -version && ffprobe -version
```

---

## 2. Run everything in Docker (simplest)

All services: Postgres, Redis, MinIO, API (migrate + seed on start), worker, Next.js web.

From the **repo root** in Ubuntu (full stack needs **Docker only** — pnpm optional):

```bash
./scripts/wsl-docker-full.sh
```

Or manually:

```bash
docker compose -f docker/docker-compose.yml -f docker/docker-compose.minio-fallback.yml up -d --build
```

(`./scripts/wsl-docker-full.sh` picks the MinIO fallback automatically when `quay.io` is unreachable.)

Wait until healthy, then open from **Windows or WSL browser**:

| Service       | URL                                                                 |
| ------------- | ------------------------------------------------------------------- |
| Web           | http://localhost:4201 (Docker; use 4200 for `pnpm dev` on the host) |
| API health    | http://localhost:5000/api/v1/health                                 |
| MinIO console | http://localhost:9001 (user `minio`, password `minio12345`)         |

Logs:

```bash
docker compose -f docker/docker-compose.yml logs -f api worker web
```

Stop:

```bash
pnpm run docker:down
```

**Login (after 1.3 seed):** `editor@kid-shorts.local` / `DevPassword123!` — see [packages/db/README.md](../packages/db/README.md).

---

## 3. Hybrid dev (infra in Docker, API + web on the host)

Faster reload for Nest/Next; still use containerized Postgres/Redis/MinIO.

### 3.1 Start infrastructure

```bash
pnpm run docker:infra
```

### 3.2 Configure `.env` for localhost

```bash
cp .env.example .env
```

Ensure these point at **published Docker ports** (defaults already match):

```env
DATABASE_URL=postgresql://kid_shorts:kid_shorts@localhost:5432/kid_shorts
REDIS_URL=redis://localhost:6379
S3_ENDPOINT=http://localhost:9000
WEB_ORIGIN=http://localhost:4200
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
SESSION_SECRET=change-me-min-32-chars-random-string
```

Load env in the shell (optional):

```bash
set -a && source .env && set +a
```

### 3.3 Install, migrate, seed

```bash
pnpm install
pnpm run db:migrate
pnpm run db:seed
```

### 3.4 Run apps (two or three terminals)

**Terminal 1 — API + web**

```bash
pnpm run dev
```

**Terminal 2 — BullMQ worker (when you need jobs / FFmpeg)**

Either run in Docker (already up if you used full stack) or on the host:

```bash
# Host worker (needs ffmpeg on WSL)
pnpm run api:worker
```

URLs: web http://localhost:4200, API http://localhost:5000/api/v1.

---

## 4. Convenience scripts

From repo root on Ubuntu:

```bash
chmod +x scripts/wsl-*.sh
./scripts/wsl-docker-full.sh      # same as pnpm run docker:up
./scripts/wsl-docker-infra.sh     # infra only
./scripts/wsl-dev-hybrid.sh       # infra + migrate + seed + pnpm dev
./scripts/wsl-check.sh            # prerequisites smoke check
```

---

## 5. Troubleshooting

| Issue                                                     | What to try                                                                                                                                                                                                                                        |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docker: command not found` in WSL                        | Enable WSL integration in Docker Desktop, or install `docker.io` in Ubuntu.                                                                                                                                                                        |
| Port already in use (5432, 5000, …)                       | Stop Windows Postgres or other stacks; `pnpm run docker:down`.                                                                                                                                                                                     |
| `pnpm: command not found`                                 | Full Docker: use `./scripts/wsl-docker-full.sh` (no pnpm). Hybrid dev: `sudo corepack enable && corepack prepare pnpm@9.15.0 --activate`, or `npm run install:deps` once, then `node_modules/.bin/pnpm`.                                           |
| API exits: `DATABASE_URL is required`                     | Export vars from `.env` or run API via Compose.                                                                                                                                                                                                    |
| Slow `pnpm install` on `/mnt/d/...`                       | Clone or copy project under `~/projects`.                                                                                                                                                                                                          |
| API container fails on migrations                         | `docker compose -f docker/docker-compose.yml logs api`; ensure Postgres is healthy.                                                                                                                                                                |
| `pull access denied for minio/minio`                      | Official images were **removed from Docker Hub**; compose uses `quay.io/minio/...`. Run `./scripts/wsl-docker-full.sh` (auto-fallback) or: `docker compose -f docker/docker-compose.yml -f docker/docker-compose.minio-fallback.yml up -d --build` |
| `quay.io` MinIO returns 401                               | Use the **minio-fallback** compose file above (`elestio/minio` + `aws-cli` for bucket init).                                                                                                                                                       |
| `Bind for 0.0.0.0:5432 failed: port is already allocated` | Compose now uses host **5433** for Postgres. Run `docker compose ... down` then `up` again so the old `5432` mapping is recreated. Hybrid dev: `DATABASE_URL=...@localhost:5433/...`                                                               |
| `bind` / port error on **4200**                           | Docker web uses host **4201** so local Next on 4200 can run together. Open http://localhost:4201 for the container UI.                                                                                                                             |
| Cookie login fails from browser                           | `WEB_ORIGIN` must match the URL you use (`4201` for Docker web, `4200` for host `pnpm dev`).                                                                                                                                                       |
| `exec /docker-entrypoint-api.sh: no such file`            | CRLF line endings: `sudo apt install dos2unix && dos2unix docker/docker-entrypoint-api.sh` (repo `.gitattributes` forces LF for `*.sh`).                                                                                                           |

---

## 6. Cursor / VS Code

- Open the folder from WSL: **Remote - WSL** → open `~/projects/kid-shorts-discovery` (or `/mnt/d/...`).
- Terminals inside the WSL window use Linux Node/Docker automatically.
- Use the same URLs (`localhost:4200`, `localhost:5000`) from the integrated browser or Windows Chrome.
