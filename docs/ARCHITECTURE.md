# Technical Architecture — Kids Shorts MVP

**Stack:** Next.js, NestJS, PostgreSQL + TypeORM, Redis + BullMQ, FFmpeg, S3-compatible storage  
**Deployment:** Docker Compose (dev and small MVP host)

---

## 1. System context

```mermaid
flowchart LR
  subgraph users [Operators]
    Editor[Editor]
    Reviewer[Reviewer]
    Admin[Admin]
  end

  subgraph platform [Platform]
    Web[Next.js Admin]
    API[NestJS API]
    Worker[BullMQ Workers]
    DB[(PostgreSQL)]
    Redis[(Redis)]
    Obj[S3-compatible Storage]
  end

  subgraph external [External Services]
    YTData[YouTube Data API]
    Pexels[Pexels API]
    Pixabay[Pixabay API]
    YTUpload[YouTube Upload OAuth]
    LLM[LLM optional]
    TTS[TTS optional]
  end

  users --> Web
  Web --> API
  API --> DB
  API --> Redis
  Worker --> Redis
  Worker --> DB
  Worker --> Obj
  Worker --> FFmpeg[FFmpeg/ffprobe]
  API --> Obj
  Worker --> YTData
  Worker --> Pexels
  Worker --> Pixabay
  Worker --> YTUpload
  Worker --> LLM
  Worker --> TTS
```

---

## 2. Repository layout (monorepo)

```
kid-shorts-discovery/
├── apps/
│   ├── web/                 # Next.js admin (App Router)
│   └── api/                 # NestJS REST API
├── packages/
│   ├── shared/              # DTOs, enums, rights policy types
│   ├── db/                  # TypeORM entities, migrations (optional split)
│   └── ffmpeg-scripts/      # Render presets, filter graphs (if shared)
├── workers/                 # BullMQ processors (can live under apps/api/src/workers)
├── docker/
│   ├── docker-compose.yml
│   └── Dockerfile.*
└── docs/                    # PRD, ARCHITECTURE.md, TASKS.md, …
```

**Principle:** API owns authorization and state transitions; workers own I/O-heavy and long-running work.

---

## 3. Application layers

### 3.1 Web (`apps/web`)

- Authentication via API (session or JWT — see `SECURITY.md`).
- Pages: discovery feed, asset search, project editor, render preview, review queue, channels/OAuth status, uploads analytics.
- Server Components for read-heavy lists; client components for editor timelines and preview players.
- Never stores provider API keys; only calls backend.

### 3.2 API (`apps/api`)

NestJS modules (suggested):

| Module           | Responsibility                          |
| ---------------- | --------------------------------------- |
| `AuthModule`     | Users, roles, sessions                  |
| `TopicsModule`   | CRUD, search, discovery trigger         |
| `AssetsModule`   | Provider search proxy, rights registry  |
| `ProjectsModule` | Drafts, status transitions, validations |
| `RendersModule`  | Enqueue render, presigned preview URLs  |
| `ReviewsModule`  | Approval/rejection, checklist           |
| `ChannelsModule` | YouTube OAuth, token storage            |
| `UploadsModule`  | Publish enqueue, status, metrics sync   |
| `AuditModule`    | Append-only audit events                |
| `HealthModule`   | Liveness, Redis/DB checks               |

**Cross-cutting:** global validation pipe, RBAC guards, idempotency keys on job enqueue where needed.

### 3.3 Workers

Queues (BullMQ):

| Queue       | Jobs                                                      |
| ----------- | --------------------------------------------------------- |
| `discovery` | `runRegionalDiscovery`, `scoreTopics`, `dedupeTopics`     |
| `media`     | `fetchProviderAsset`, `verifyLicenseSnapshot`             |
| `render`    | `composeShort`, `generateThumbnail`, `runTechnicalChecks` |
| `publish`   | `uploadToYoutube`, `syncVideoMetrics`                     |

Workers run in the same NestJS process as a separate entry (`pnpm api:worker`) or dedicated container in Compose.

---

## 4. Core workflows (sequence)

### 4.1 Discovery

1. `POST /discoveries/run` → `discovery` job with region/language/category/window.
2. Worker calls YouTube Data API (search/trend signals per configured strategy).
3. Persists `topics` with `score`, `discovered_at`; upsert by canonical `source_url`.
4. UI polls job status or uses SSE later (MVP: poll).

### 4.2 Rights and assets

1. `GET /assets?query=` proxies to Pexels/Pixabay with server-side API keys.
2. On import, worker downloads license page snapshot metadata + stores `proof_url`.
3. `RightsPolicyService` sets `rights_status`: `unknown` | `cleared` | `blocked` | `needs_review`.
4. Projects referencing `blocked` assets cannot enter `in_review`.

### 4.3 Render

1. `POST /projects/:id/render` validates draft + cleared assets.
2. Worker: download segments → normalize → concat/overlay captions → mix narration → export 1080×1920.
3. `render_jobs.output_key` points to object storage; technical checks via ffprobe (duration, resolution, codecs).
4. API issues short-lived presigned URL for preview.

### 4.4 Review and publish

1. Editor submits → `in_review`.
2. Reviewer `POST /projects/:id/approve` → `approved` + audit.
3. `POST /projects/:id/publish` enqueues only if latest render succeeded and status is `approved`.
4. Publish worker uses stored OAuth refresh token for channel; sets Made for Kids per `projects.audience`.
5. `uploads` row tracks `youtube_video_id`, `status`, errors.

---

## 5. Data and storage

- **PostgreSQL:** canonical state, audit, job metadata (not binary blobs).
- **S3-compatible:** licensed originals (if cached), renders, thumbnails, optional license HTML snapshots.
- Key pattern: `{env}/{tenant}/projects/{projectId}/renders/{jobId}.mp4`

See `DATABASE.md` for entities and indexes.

---

## 6. Integration boundaries

| Integration      | Pattern                                                                       |
| ---------------- | ----------------------------------------------------------------------------- |
| YouTube Data API | API key or OAuth per operation; strict quota tracking in DB or Redis counters |
| Pexels / Pixabay | Server-only keys; rate limit + cache search results briefly in Redis          |
| YouTube upload   | OAuth 2.0 refresh tokens encrypted at rest                                    |
| LLM / TTS        | Optional; behind feature flag; no child PII in prompts                        |

---

## 7. Security architecture (summary)

- RBAC: `admin` | `editor` | `reviewer` (reviewer may be combined with editor in MVP).
- Secrets in environment / secret store; never in frontend bundle.
- All publish and approve actions logged to `audit_events`.
- Upload scope limited to channel owner’s connected account.

Details: `SECURITY.md`.

---

## 8. Observability

- **Sentry:** API + worker unhandled errors, release tracking.
- **OpenTelemetry:** HTTP spans, BullMQ job spans, outbound HTTP to providers.
- Structured logs: `jobId`, `projectId`, `queue`, `attempt`.

---

## 9. Docker Compose (MVP services)

| Service               | Image / build             | Purpose                             |
| --------------------- | ------------------------- | ----------------------------------- |
| `postgres`            | postgres:16               | Primary DB                          |
| `redis`               | redis:7                   | BullMQ                              |
| `minio` or compatible | minio                     | Local S3                            |
| `api`                 | build `apps/api`          | REST + optional embedded metrics    |
| `worker`              | same image, different CMD | Process queues                      |
| `web`                 | build `apps/web`          | Admin UI                            |
| `ffmpeg`              | optional sidecar          | Only if not bundled in worker image |

Worker image must include `ffmpeg` and `ffprobe` on PATH.

---

## 10. Scalability notes (post-MVP)

- Split workers by queue; horizontal scale with Redis.
- Read replicas for analytics queries.
- Separate upload workers due to long-running multipart uploads.
- CDN in front of preview URLs if operators are distributed.

---

## 11. Technology choices — rationale

| Choice  | Why                                                |
| ------- | -------------------------------------------------- |
| NestJS  | Structured modules, guards, DI for policy services |
| TypeORM | Migrations align with entity-first MVP data model  |
| BullMQ  | Retries, backoff, visibility for render/upload     |
| Next.js | Fast admin UI, SSR for internal tools              |
| FFmpeg  | Industry standard for deterministic transcoding    |

---

## 12. Related documents

- `PRD.md` — requirements and acceptance
- `DATABASE.md` — schema
- `API_SPEC.md` — REST contracts
- `VIDEO_PIPELINE.md` — FFmpeg and job pipeline
- `UI_UX.md` — admin UI
- `SECURITY.md` — auth and secrets
- `CONTENT_POLICY.md` — compliance
- `AGENTS.md` — implementation rules for AI/humans
