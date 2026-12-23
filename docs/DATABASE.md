# Database Design — PostgreSQL + TypeORM

Canonical schema for MVP. All timestamps in **UTC** (`timestamptz`). Primary keys: **UUID** (`uuid_generate_v4()` or app-generated UUIDv7 later).

---

## 1. Entity relationship overview

```mermaid
erDiagram
  users ||--o{ channels : owns
  users ||--o{ projects : creates
  users ||--o{ audit_events : acts
  topics ||--o{ projects : inspires
  projects ||--o{ project_assets : uses
  assets ||--o{ project_assets : referenced
  projects ||--o{ render_jobs : has
  projects ||--o{ uploads : has
  channels ||--o{ uploads : publishes
  users ||--o{ projects : reviews
```

---

## 2. Enums

```sql
-- Suggested PostgreSQL enums (or TypeScript enums + varchar in MVP)

CREATE TYPE user_role AS ENUM ('admin', 'editor', 'reviewer');

CREATE TYPE rights_status AS ENUM (
  'unknown',
  'cleared',
  'blocked',
  'needs_review'
);

CREATE TYPE project_status AS ENUM (
  'draft',
  'in_review',
  'approved',
  'rejected',
  'published'
);

CREATE TYPE job_status AS ENUM (
  'queued',
  'active',
  'completed',
  'failed'
);

CREATE TYPE upload_status AS ENUM (
  'pending',
  'uploading',
  'published',
  'failed'
);

CREATE TYPE audience_setting AS ENUM (
  'made_for_kids',
  'not_made_for_kids',
  'mixed_review_needed'
);
```

---

## 3. Tables

### 3.1 `users`

| Column        | Type                   | Notes                    |
| ------------- | ---------------------- | ------------------------ |
| id            | uuid PK                |                          |
| email         | citext UNIQUE NOT NULL |                          |
| password_hash | text                   | or external auth subject |
| role          | user_role NOT NULL     |                          |
| created_at    | timestamptz            |                          |
| updated_at    | timestamptz            |                          |

**Indexes:** `UNIQUE (email)`

---

### 3.2 `channels`

YouTube connection per operator account.

| Column                  | Type               | Notes          |
| ----------------------- | ------------------ | -------------- |
| id                      | uuid PK            |                |
| owner_id                | uuid FK → users.id |                |
| youtube_channel_id      | text NOT NULL      |                |
| title                   | text               |                |
| oauth_refresh_token_enc | text NOT NULL      | encrypted blob |
| oauth_scope             | text               |                |
| token_expires_at        | timestamptz        | nullable       |
| created_at              | timestamptz        |                |

**Indexes:** `UNIQUE (youtube_channel_id)`, `INDEX (owner_id)`

---

### 3.3 `topics`

Discovery results.

| Column          | Type                 | Notes                 |
| --------------- | -------------------- | --------------------- |
| id              | uuid PK              |                       |
| region          | char(2) NOT NULL     | ISO country           |
| language        | text NOT NULL        | BCP 47, e.g. `en`     |
| category        | text                 |                       |
| title           | text                 |                       |
| source_url      | text NOT NULL        | canonical URL         |
| source_platform | text                 | e.g. `youtube`        |
| external_id     | text                 | video or trend id     |
| score           | numeric(12,4)        | ranking               |
| metrics         | jsonb                | views, velocity, etc. |
| discovered_at   | timestamptz NOT NULL |                       |
| ignored_at      | timestamptz          | soft hide             |

**Indexes:**

- `UNIQUE (source_url)` where `ignored_at IS NULL` — use partial unique index or dedupe in app with canonicalization
- `INDEX (region, language, discovered_at DESC)`
- `INDEX (score DESC)` for feeds

---

### 3.4 `assets`

Licensed footage registry.

| Column            | Type                                     | Notes                            |
| ----------------- | ---------------------------------------- | -------------------------------- |
| id                | uuid PK                                  |                                  |
| provider          | text NOT NULL                            | `pexels`, `pixabay`              |
| provider_asset_id | text NOT NULL                            |                                  |
| source_url        | text NOT NULL                            | page URL                         |
| download_url      | text                                     | ephemeral; refresh from provider |
| creator           | text                                     |                                  |
| license_type      | text NOT NULL                            |                                  |
| proof_url         | text                                     | license page                     |
| license_snapshot  | jsonb                                    | optional cached terms            |
| rights_status     | rights_status NOT NULL DEFAULT 'unknown' |
| rights_notes      | text                                     |                                  |
| recheck_at        | timestamptz                              |                                  |
| storage_key       | text                                     | if cached locally                |
| created_at        | timestamptz                              |                                  |
| updated_at        | timestamptz                              |                                  |

**Indexes:** `UNIQUE (provider, provider_asset_id)`, `INDEX (rights_status)`

---

### 3.5 `projects`

| Column        | Type                                    | Notes                       |
| ------------- | --------------------------------------- | --------------------------- |
| id            | uuid PK                                 |                             |
| topic_id      | uuid FK → topics.id NULL                |                             |
| created_by_id | uuid FK → users.id                      |                             |
| reviewer_id   | uuid FK → users.id NULL                 |                             |
| title         | text                                    | YouTube title candidate     |
| description   | text                                    |                             |
| script        | text                                    |                             |
| captions      | jsonb                                   | timed text or SRT parsed    |
| audience      | audience_setting NOT NULL               |                             |
| made_for_kids | boolean NOT NULL                        | derived Enforced on publish |
| status        | project_status NOT NULL DEFAULT 'draft' |                             |
| review_notes  | text                                    | rejection reason            |
| approved_at   | timestamptz                             |                             |
| created_at    | timestamptz                             |                             |
| updated_at    | timestamptz                             |                             |

**Indexes:** `INDEX (status)`, `INDEX (created_by_id)`, `INDEX (topic_id)`

---

### 3.6 `project_assets`

Segment timeline per project.

| Column      | Type                                    | Notes             |
| ----------- | --------------------------------------- | ----------------- |
| project_id  | uuid FK → projects.id ON DELETE CASCADE |                   |
| asset_id    | uuid FK → assets.id                     |                   |
| sort_order  | int NOT NULL                            |                   |
| start_ms    | int NOT NULL                            | trim in source    |
| end_ms      | int NOT NULL                            |                   |
| PRIMARY KEY | (project_id, asset_id, sort_order)      | or surrogate uuid |

**Check:** `end_ms > start_ms`

---

### 3.7 `render_jobs`

| Column         | Type                  | Notes  |
| -------------- | --------------------- | ------ |
| id             | uuid PK               |        |
| project_id     | uuid FK → projects.id |        |
| status         | job_status NOT NULL   |        |
| output_key     | text                  | S3 key |
| thumbnail_key  | text                  |        |
| duration_ms    | int                   |        |
| ffprobe_report | jsonb                 |        |
| error_message  | text                  |        |
| attempt        | int DEFAULT 0         |        |
| bull_job_id    | text                  |        |
| created_at     | timestamptz           |        |
| completed_at   | timestamptz           |        |

**Indexes:** `INDEX (project_id, created_at DESC)`

---

### 3.8 `uploads`

| Column            | Type                     | Notes                      |
| ----------------- | ------------------------ | -------------------------- |
| id                | uuid PK                  |                            |
| project_id        | uuid FK → projects.id    |                            |
| channel_id        | uuid FK → channels.id    |                            |
| render_job_id     | uuid FK → render_jobs.id |                            |
| youtube_video_id  | text                     |                            |
| status            | upload_status NOT NULL   |                            |
| published_at      | timestamptz              |                            |
| error_message     | text                     |                            |
| metadata_snapshot | jsonb                    | title, tags at upload time |
| metrics           | jsonb                    | views, retention           |
| metrics_synced_at | timestamptz              |                            |
| created_at        | timestamptz              |                            |

**Indexes:** `INDEX (project_id)`, `UNIQUE (youtube_video_id)` where not null

---

### 3.9 `audit_events`

Append-only.

| Column      | Type                    | Notes                                     |
| ----------- | ----------------------- | ----------------------------------------- |
| id          | uuid PK                 |                                           |
| actor_id    | uuid FK → users.id NULL | system jobs null                          |
| entity_type | text NOT NULL           | `project`, `asset`, `upload`, ...         |
| entity_id   | uuid NOT NULL           |                                           |
| action      | text NOT NULL           | `approve`, `publish`, `rights_block`, ... |
| payload     | jsonb                   | checklist, diff                           |
| created_at  | timestamptz NOT NULL    |                                           |

**Indexes:** `INDEX (entity_type, entity_id, created_at DESC)`, `INDEX (actor_id, created_at DESC)`

---

### 3.10 Optional MVP tables

**`discovery_runs`** — track batch discovery jobs

| Column                    | Type        |
| ------------------------- | ----------- |
| id                        | uuid PK     |
| parameters                | jsonb       |
| status                    | job_status  |
| topics_created            | int         |
| started_at / completed_at | timestamptz |

**`oauth_states`** — CSRF state for YouTube connect flow (short-lived)

---

## 4. Referential integrity rules

- Delete `project` cascades `project_assets` and orphan policy for `render_jobs` (keep for audit).
- Cannot delete `asset` referenced by `project_assets` without force admin tool.
- `uploads.render_job_id` must reference a **completed** render_job.

---

## 5. Application-level invariants (enforce in services)

1. Publish only if `projects.status = 'approved'` and latest render `completed`.
2. Transition to `in_review` only if all `project_assets` linked assets have `rights_status IN ('cleared', 'needs_review')` and none `blocked`.
3. Publish blocked if any asset `needs_review` unless reviewer checklist flag `rights_exception` recorded in audit (MVP: disallow exception — all must be `cleared`).
4. `made_for_kids` on upload must match `projects.audience` mapping.

---

## 6. TypeORM notes

- One entity file per table under `packages/db/src/entities` or `apps/api/src/entities`.
- Migrations generated via CLI; name like `1735000000000-InitSchema.ts`.
- Use `@CreateDateColumn` / `@UpdateDateColumn` where applicable.
- JSON columns: `jsonb` with explicit TypeScript interfaces in `packages/shared`.

---

## 7. Seed data (dev)

- One admin user, one editor, one reviewer (or combined roles).
- Sample topic rows for UI development without hitting YouTube API.
- Sample assets with each `rights_status` for policy UI tests.

---

## 8. Future extensions (not MVP)

- `script_versions`, `voice_tracks`, multi-language captions
- `provider_quota_counters`
- Row-level tenancy if multiple organizations
