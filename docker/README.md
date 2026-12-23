# Docker — MVP stack

Aligned with [ARCHITECTURE.md](../docs/ARCHITECTURE.md) §9.

| Service    | Image                   | Host ports                 |
| ---------- | ----------------------- | -------------------------- |
| `postgres` | `postgres:16-alpine`    | 5432                       |
| `redis`    | `redis:7-alpine`        | 6379                       |
| `minio`    | pinned MinIO release    | 9000 (API), 9001 (console) |
| `api`      | `docker/Dockerfile.api` | 5000                       |
| `worker`   | same as `api`           | —                          |
| `web`      | `docker/Dockerfile.web` | 4200                       |

- **Worker** shares the API image; includes **ffmpeg** and **ffprobe** on `PATH`.
- **FFmpeg presets** ship in the image at `packages/ffmpeg-scripts/` (not a separate sidecar).
- **Processors** live in `apps/api/src/workers/`; worker entrypoint `node dist/worker.js`.

```bash
npm run docker:up
npm run docker:infra   # postgres + redis + minio only
npm run docker:down
```
