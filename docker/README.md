# Docker — MVP stack

Aligned with [ARCHITECTURE.md](../docs/ARCHITECTURE.md) §9.

| Service    | Image                                      | Host ports                                 |
| ---------- | ------------------------------------------ | ------------------------------------------ |
| `postgres` | `postgres:16-alpine`                       | **5433** (host; container 5432)            |
| `redis`    | `redis:7-alpine`                           | 6379                                       |
| `minio`    | `quay.io/minio/minio` (Hub images removed) | 9000 (API), 9001 (console)                 |
| `api`      | `docker/Dockerfile.api`                    | 5000                                       |
| `worker`   | same as `api`                              | —                                          |
| `web`      | `docker/Dockerfile.web`                    | **4201** (host; local dev often uses 4200) |

- **Worker** shares the API image; includes **ffmpeg** and **ffprobe** on `PATH`.
- **FFmpeg presets** ship in the image at `packages/ffmpeg-scripts/` (not a separate sidecar).
- **Processors** live in `apps/api/src/workers/`; worker entrypoint `node dist/worker.js`.

```bash
npm run docker:up
npm run docker:infra   # postgres + redis + minio only
npm run docker:down
```

On **WSL2 Ubuntu**, see [docs/WSL.md](../docs/WSL.md) or `./scripts/wsl-docker-full.sh`.

Postgres is published on host **5433** by default (avoids local PostgreSQL on 5432). API containers still use `postgres:5432` on the Docker network. For host tools, use `localhost:5433` in `DATABASE_URL`.

If MinIO pulls fail (`minio/minio` on Hub is gone; `quay.io` blocked on your network):

```bash
docker compose -f docker/docker-compose.yml -f docker/docker-compose.minio-fallback.yml up -d --build
```
