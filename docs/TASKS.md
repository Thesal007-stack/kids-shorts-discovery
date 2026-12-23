# Development Tasks — MVP (6 weeks)

Executable backlog aligned with `PRD.md`. Check boxes as completed. **Phase 1 priority:** discovery engine + rights registry (Weeks 1–2) before full publish path.

**MVP defaults:** age 3–6, animals + basic learning, English narration, Pexels + Pixabay.

---

## Week 1 — Foundation

### 1.1 Monorepo and tooling

- [x] Initialize pnpm workspace: `apps/web`, `apps/api`, `packages/shared`
- [x] Root ESLint + Prettier + TypeScript project references
- [x] `.env.example` with documented variables (no secrets committed)
- [x] README with `docker compose up` and migration commands

### 1.2 Docker Compose

- [x] Services: PostgreSQL, Redis, MinIO (or S3-compatible), api, worker, web
- [x] Worker image includes FFmpeg/ffprobe
- [x] Healthchecks for postgres/redis

### 1.3 Database and auth

- [ ] TypeORM setup + initial migration (`users`, `audit_events` minimum)
- [ ] Implement roles: admin, editor, reviewer
- [ ] Login/session or JWT (document in SECURITY.md later)
- [ ] Seed dev users

### 1.4 API skeleton

- [ ] NestJS bootstrap, global validation, exception filter
- [ ] `GET /health` (DB + Redis)
- [ ] Audit helper: `recordAudit(actor, entity, action, payload)`

**Week 1 done when:** operator can log in, API and DB run under Compose, empty admin shell loads.

---

## Week 2 — Discovery + rights registry (Phase 1)

### 2.1 Data model

- [ ] Migrations: `topics`, `discovery_runs`, `assets`
- [ ] Partial unique index or service dedupe on `topics.source_url`
- [ ] Entities + shared DTOs

### 2.2 YouTube discovery

- [ ] `POST /discoveries/run` → BullMQ `discovery` queue
- [ ] Worker: regional/language/category filters (US, GB, CA, AU, JP, KR)
- [ ] Persist score + metrics JSON; handle quota errors gracefully
- [ ] `GET /topics` with filters, sort by score/date

### 2.3 Web — discovery UI

- [ ] Discovery run form + job status poll
- [ ] Topic list with filters; action “Create project from topic”
- [ ] Ignore/hide topic (sets `ignored_at`)

### 2.4 Licensed footage + rights

- [ ] `GET /assets` search proxy (Pexels + Pixabay server-side keys)
- [ ] Import asset → store license fields + `proof_url`
- [ ] Implement `RightsPolicyService` (unit tests):
  - unknown → block
  - incompatible license → `blocked`
  - cleared providers per MVP policy → `cleared`
- [ ] UI: asset search, import, rights status badge

**Week 2 done when:** E2E discover topics + import cleared asset with evidence; blocked assets visible and unusable in project (guard placeholder OK).

---

## Week 3 — Project builder + render

### 3.1 Projects

- [ ] Migrations: `projects`, `project_assets`, `render_jobs`
- [ ] `POST /projects`, `PATCH /projects/:id`, attach assets with trim windows
- [ ] Status: draft only; validate asset rights on save
- [ ] Script + captions fields (manual edit; optional stub for LLM)

### 3.2 Render pipeline

- [ ] `POST /projects/:id/render` → `render` queue
- [ ] FFmpeg: 1080×1920 H.264/AAC, concat segments, burn or soft captions (choose one for MVP)
- [ ] Upload output to object storage; ffprobe validation
- [ ] Presigned preview URL endpoint

### 3.3 Web — project editor

- [ ] Timeline UI (segment order, start/end ms)
- [ ] Trigger render + show job progress
- [ ] Video preview player

**Week 3 done when:** draft project renders valid MP4 preview without review/publish.

---

## Week 4 — Review + safety

### 4.1 Review workflow

- [ ] Submit for review → `in_review`
- [ ] `POST /projects/:id/approve` (ReviewerGuard) → `approved` + audit
- [ ] Reject → `rejected` + notes → back to `draft`
- [ ] Checklist UI (child safety, rights, title, thumbnail, Made for Kids)

### 4.2 Thumbnail and metadata

- [ ] Thumbnail from render or frame grab; reviewer can reject
- [ ] Title/description/tags fields with validation length

### 4.3 Guards

- [ ] Integration tests: cannot publish without approval
- [ ] Cannot approve with `blocked` assets

**Week 4 done when:** full internal loop render → review → approved with audit trail.

---

## Week 5 — YouTube OAuth + publish

### 5.1 Channels

- [ ] Migration: `channels` with encrypted refresh token
- [ ] OAuth connect/callback flow for YouTube
- [ ] List connected channels in admin

### 5.2 Upload

- [ ] Migration: `uploads`
- [ ] `POST /projects/:id/publish` (approved only) → `publish` queue
- [ ] YouTube resumable upload; set Made for Kids from project
- [ ] Retry/backoff; persist errors on `uploads`
- [ ] Audit every publish attempt

### 5.3 Web

- [ ] Publish button only when approved + render complete
- [ ] Upload status page with retry

**Week 5 done when:** E2E to YouTube test channel (or mocked in CI + manual test channel).

---

## Week 6 — Analytics, tests, pilot

### 6.1 Analytics

- [ ] `GET /uploads/:id` + list with metrics fields
- [ ] Scheduled `syncVideoMetrics` job (best-effort retention)
- [ ] Dashboard cards: upload count, views (no revenue claims)

### 6.2 Testing

- [ ] Unit: ranking/dedupe, rights policy, status transitions
- [ ] Integration: queue retry, provider rate limit handling
- [ ] E2E: discover → asset → render → approve → publish (mock external where needed)
- [ ] Negative tests for publish guards

### 6.3 Pilot

- [ ] Produce and human-inspect **10 Shorts**
- [ ] Checklist: attribution, audio rights, child suitability
- [ ] Fix top issues; document known limits in README

### 6.4 Observability

- [ ] Sentry wired to API + worker
- [ ] Basic OpenTelemetry spans on HTTP and jobs

**Week 6 done when:** pilot KPIs met per PRD (rights 100%, 0 unapproved uploads, render ≥95% success).

---

## Specification references (while implementing)

| Week | Read first                                               |
| ---- | -------------------------------------------------------- |
| 1    | `ARCHITECTURE.md`, `DATABASE.md`, `SECURITY.md`          |
| 2    | `API_SPEC.md` (topics/assets), `CONTENT_POLICY.md`       |
| 3    | `VIDEO_PIPELINE.md`, `API_SPEC.md` (render)              |
| 4    | `UI_UX.md` (review), `CONTENT_POLICY.md` (checklist)     |
| 5    | `SECURITY.md` (OAuth), `API_SPEC.md` (publish)           |
| 6    | `PRD.md` (pilot KPIs), `VIDEO_PIPELINE.md` (metrics job) |

---

## Quick start for AI agents

**If starting from empty repo, execute in order:**

1. Week 1.1 → 1.2 → 1.3 → 1.4
2. Week 2.1 → 2.2 → 2.4 → 2.3
3. Stop and confirm with owner before Week 5 OAuth credentials

Do not implement YouTube upload until review gates and rights policy tests pass.

---

## Task sizing legend

- Each bullet ≈ 0.5–1 day for one developer familiar with NestJS/Next.js
- Adjust for pair programming or agent-assisted velocity
