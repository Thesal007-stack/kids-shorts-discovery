# Workers (BullMQ)

Processor code lives under **`apps/api/src/workers/`** (same NestJS repo, separate process entry).

| Entry  | Command                                                                      |
| ------ | ---------------------------------------------------------------------------- |
| Local  | `pnpm api:worker` (root) or `pnpm --filter @kid-shorts/api run start:worker` |
| Docker | `worker` service in `docker/docker-compose.yml` (`node dist/worker.js`)      |

Queues: `discovery`, `media`, `render`, `publish` — see [ARCHITECTURE.md](../docs/ARCHITECTURE.md) §3.3 and [VIDEO_PIPELINE.md](../docs/VIDEO_PIPELINE.md).
