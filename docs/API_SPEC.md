# API Specification — REST (NestJS)

**Base URL:** `https://{host}/api/v1` (dev: `http://localhost:5000/api/v1`)  
**Format:** JSON unless noted. Timestamps: ISO 8601 UTC. IDs: UUID strings.

---

## 1. Conventions

### 1.1 Authentication

MVP uses **HTTP-only session cookie** or `Authorization: Bearer <access_token>` (see `SECURITY.md`). All routes below except `auth/*` and `health` require authentication.

### 1.2 Errors

```json
{
  "statusCode": 403,
  "error": "Forbidden",
  "message": "Human-readable summary",
  "code": "PROJECT_NOT_APPROVED",
  "details": {}
}
```

| HTTP | When                                   |
| ---- | -------------------------------------- |
| 400  | Validation failure                     |
| 401  | Not authenticated                      |
| 403  | RBAC or business rule (rights, status) |
| 404  | Resource not found                     |
| 409  | Illegal state transition               |
| 429  | Rate limit / provider quota            |
| 502  | Upstream provider error (retryable)    |

Stable `code` values (non-exhaustive): `RIGHTS_BLOCKED`, `PROJECT_NOT_APPROVED`, `RENDER_NOT_READY`, `INVALID_STATUS_TRANSITION`, `OAUTH_CHANNEL_REQUIRED`, `YOUTUBE_QUOTA_EXCEEDED`.

### 1.3 Pagination

Query: `?page=1&limit=20` (default limit 20, max 100).

```json
{
  "data": [],
  "meta": { "page": 1, "limit": 20, "total": 42 }
}
```

### 1.4 Roles

| Role       | Capabilities                                        |
| ---------- | --------------------------------------------------- |
| `admin`    | Users, channels, audit, all editor/reviewer actions |
| `editor`   | Discovery, assets, projects, render, submit review  |
| `reviewer` | Approve/reject; read all project/review data        |

Reviewers may also hold `editor` via separate account or combined `role` enum per deployment (MVP: one role per user).

---

## 2. Health

### `GET /health`

**Auth:** none

**200**

```json
{
  "status": "ok",
  "postgres": "up",
  "redis": "up",
  "version": "0.1.0"
}
```

---

## 3. Auth

### `POST /auth/login`

**Body**

```json
{ "email": "editor@example.com", "password": "..." }
```

**200**

```json
{
  "user": { "id": "...", "email": "...", "role": "editor" }
}
```

Sets session cookie if cookie mode.

### `POST /auth/logout`

**200** `{ "ok": true }`

### `GET /auth/me`

**200** `{ "id", "email", "role" }`

---

## 4. Users (admin)

### `GET /users`

**Role:** `admin`

### `POST /users`

**Body:** `{ "email", "password", "role": "editor" | "reviewer" | "admin" }`

### `PATCH /users/:id`

**Body:** partial `{ "role", "password" }`

---

## 5. Topics & discovery

### `GET /topics`

**Query**

| Param             | Type     | Description                        |
| ----------------- | -------- | ---------------------------------- |
| `region`          | string   | ISO country, e.g. `US`             |
| `language`        | string   | e.g. `en`                          |
| `category`        | string   | optional                           |
| `from`            | datetime | discovered_at >=                   |
| `to`              | datetime | discovered_at <=                   |
| `q`               | string   | title search                       |
| `sort`            | string   | `score` (default), `discovered_at` |
| `order`           | string   | `desc` (default), `asc`            |
| `include_ignored` | boolean  | default false                      |

**200**

```json
{
  "data": [
    {
      "id": "...",
      "region": "US",
      "language": "en",
      "category": "animals",
      "title": "Ocean animals for kids",
      "sourceUrl": "https://...",
      "sourcePlatform": "youtube",
      "externalId": "...",
      "score": 87.5,
      "metrics": { "viewCount": 120000 },
      "discoveredAt": "2026-12-20T10:00:00Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 1 }
}
```

### `POST /topics/:id/ignore`

**Body:** optional `{ "reason": "off-brand" }`  
**200** topic with `ignoredAt` set.

### `POST /discoveries/run`

**Role:** `editor` | `admin`  
Enqueue discovery job.

**Body**

```json
{
  "regions": ["US", "GB"],
  "language": "en",
  "category": "animals",
  "publishedAfter": "2026-12-01T00:00:00Z",
  "maxResults": 50
}
```

**202**

```json
{
  "discoveryRunId": "...",
  "jobId": "bull:...",
  "status": "queued"
}
```

### `GET /discoveries/:runId`

**200**

```json
{
  "id": "...",
  "status": "completed",
  "parameters": {},
  "topicsCreated": 12,
  "startedAt": "...",
  "completedAt": "...",
  "errorMessage": null
}
```

---

## 6. Assets

### `GET /assets/search`

Proxy search to Pexels/Pixabay (server-side keys). Does not persist until import.

**Query:** `query`, `provider` (`pexels` | `pixabay` | `all`), `page`, `limit`

**200**

```json
{
  "data": [
    {
      "provider": "pexels",
      "providerAssetId": "12345",
      "previewUrl": "https://...",
      "sourceUrl": "https://www.pexels.com/video/...",
      "creator": "Jane Doe",
      "durationSec": 42,
      "licenseType": "pexels_license"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 200 }
}
```

### `GET /assets`

List **imported** registry assets.

**Query:** `rightsStatus`, `provider`, `q`, pagination

**200:** array of asset records (see import response).

### `POST /assets/import`

**Role:** `editor` | `admin`

**Body**

```json
{
  "provider": "pexels",
  "providerAssetId": "12345"
}
```

**201** — runs `media` job to snapshot license; initial `rightsStatus` from policy.

```json
{
  "id": "...",
  "provider": "pexels",
  "providerAssetId": "12345",
  "sourceUrl": "https://...",
  "creator": "Jane Doe",
  "licenseType": "pexels_license",
  "proofUrl": "https://www.pexels.com/license/",
  "rightsStatus": "cleared",
  "rightsNotes": null,
  "recheckAt": "2027-06-01T00:00:00Z",
  "createdAt": "..."
}
```

### `PATCH /assets/:id`

**Role:** `admin` | `reviewer` (manual override)

**Body:** `{ "rightsStatus", "rightsNotes", "recheckAt" }` — writes `audit_events`.

---

## 7. Projects

### `GET /projects`

**Query:** `status`, `createdBy`, pagination

### `POST /projects`

**Body**

```json
{
  "topicId": "optional-uuid",
  "title": "Counting dolphins!",
  "description": "Learn to count 1-5 with dolphins.",
  "script": "Hello friends! Today we count dolphins...",
  "captions": [{ "startMs": 0, "endMs": 2500, "text": "Hello friends!" }],
  "audience": "made_for_kids",
  "madeForKids": true
}
```

**201** `status: "draft"`

### `GET /projects/:id`

Includes `projectAssets`, latest `renderJob` summary, `upload` summary if any.

### `PATCH /projects/:id`

**Body:** partial fields; only when `status` is `draft` or `rejected` (except admin tools).

**Body (assets):** use `PUT /projects/:id/assets` for segment list.

### `PUT /projects/:id/assets`

Replace segment timeline.

**Body**

```json
{
  "segments": [
    {
      "assetId": "...",
      "sortOrder": 0,
      "startMs": 0,
      "endMs": 15000
    }
  ]
}
```

**409** if any asset `rightsStatus` is `blocked` or `unknown`.

### `POST /projects/:id/submit-review`

**Role:** `editor`  
**409** unless all assets `cleared` (MVP: `needs_review` not allowed for submit).

**200** `{ "status": "in_review" }`

---

## 8. Render

### `POST /projects/:id/render`

**Role:** `editor`  
Validates draft, cleared assets, target duration 30–60s (warning if outside).

**202**

```json
{
  "renderJobId": "...",
  "status": "queued"
}
```

### `GET /projects/:id/render-jobs`

List jobs newest first.

### `GET /render-jobs/:jobId`

```json
{
  "id": "...",
  "projectId": "...",
  "status": "completed",
  "outputKey": "prod/projects/.../renders/....mp4",
  "thumbnailKey": "...",
  "durationMs": 45000,
  "ffprobeReport": { "width": 1080, "height": 1920, "codec": "h264" },
  "errorMessage": null,
  "createdAt": "...",
  "completedAt": "..."
}
```

### `GET /render-jobs/:jobId/preview-url`

**200**

```json
{
  "url": "https://minio/...",
  "expiresAt": "2026-12-23T08:15:00Z",
  "kind": "video"
}
```

Same pattern for `thumbnail-url` if split.

---

## 9. Review

### `GET /reviews/queue`

**Role:** `reviewer` | `admin`  
**Query:** pagination — projects with `status: in_review`

### `POST /projects/:id/approve`

**Role:** `reviewer` | `admin`

**Body**

```json
{
  "checklist": {
    "rightsVerified": true,
    "childSafety": true,
    "educationalAccuracy": true,
    "titleOk": true,
    "thumbnailOk": true,
    "madeForKidsCorrect": true
  },
  "notes": "optional"
}
```

**200** `{ "status": "approved", "approvedAt": "...", "reviewerId": "..." }`

### `POST /projects/:id/reject`

**Body:** `{ "reason": "Title overpromises learning outcomes" }`  
**200** `{ "status": "rejected" }`

---

## 10. Channels & YouTube OAuth

### `GET /channels`

Owned channels for current user; admins see all.

### `GET /channels/oauth/start`

**200** `{ "authorizationUrl": "https://accounts.google.com/..." }`

### `GET /channels/oauth/callback`

Query: `code`, `state` — browser redirect handler; creates/updates `channels`.

### `DELETE /channels/:id`

**Role:** owner or `admin` — revokes local token; does not revoke Google grant (document for operators).

---

## 11. Publish & uploads

### `POST /projects/:id/publish`

**Role:** `editor` | `admin`  
**403** `PROJECT_NOT_APPROVED` if not approved.  
**403** `RENDER_NOT_READY` if no completed render.

**Body**

```json
{
  "channelId": "...",
  "renderJobId": "optional-default-latest-completed",
  "privacyStatus": "public",
  "scheduledAt": null
}
```

**202**

```json
{
  "uploadId": "...",
  "status": "pending"
}
```

### `GET /uploads`

**Query:** `status`, `channelId`, pagination

### `GET /uploads/:id`

```json
{
  "id": "...",
  "projectId": "...",
  "channelId": "...",
  "renderJobId": "...",
  "youtubeVideoId": "abc123",
  "status": "published",
  "publishedAt": "...",
  "errorMessage": null,
  "metadataSnapshot": {
    "title": "...",
    "madeForKids": true
  },
  "metrics": {
    "viewCount": 1500,
    "averageViewDurationSec": null,
    "audienceRetention": null
  },
  "metricsSyncedAt": "..."
}
```

### `POST /uploads/:id/retry`

**Role:** `editor` | `admin` — only when `status: failed` and project still `approved`.

### `POST /uploads/:id/sync-metrics`

Enqueue metrics job (or sync inline for MVP if fast).

---

## 12. Audit

### `GET /audit-events`

**Role:** `admin` | `reviewer` (read-only)

**Query:** `entityType`, `entityId`, `actorId`, `from`, `to`, pagination

```json
{
  "data": [
    {
      "id": "...",
      "actorId": "...",
      "entityType": "project",
      "entityId": "...",
      "action": "approve",
      "payload": { "checklist": {} },
      "createdAt": "..."
    }
  ],
  "meta": {}
}
```

---

## 13. Optional AI (feature flag)

### `POST /projects/:id/generate-script`

**Body:** `{ "tone": "friendly", "maxSeconds": 45 }`  
**200:** `{ "script", "captions" }` — does not auto-save; client PATCHes project.

### `POST /projects/:id/generate-narration`

**Body:** `{ "voiceId": "default-en" }`  
**202:** job producing audio key under project storage; attach in render job input.

---

## 14. Webhooks (post-MVP)

Not in MVP. Future: `upload.completed` to external systems.

---

## 15. Idempotency

For `POST /projects/:id/render` and `POST /projects/:id/publish`, clients may send:

`Idempotency-Key: <uuid>`

Server returns same `202` response body for duplicate keys within 24h.

---

## 16. Related documents

- `DATABASE.md` — field mapping (`camelCase` in JSON ↔ `snake_case` in DB)
- `SECURITY.md` — auth, CORS, rate limits
- `VIDEO_PIPELINE.md` — render job inputs/outputs
