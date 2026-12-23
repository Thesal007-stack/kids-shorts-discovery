# Kids Shorts Discovery & Publishing Platform — Product Requirements (MVP)

**Owner:** Visal Torn  
**Audience:** International families  
**Format:** 30–60 second vertical (9:16) educational Shorts  
**Document version:** December 2026 — MVP

---

## 1. Vision and outcome

Deliver a **web admin dashboard** that helps a small editorial team:

1. Discover popular, children-appropriate video **topics** from international signals (not repost other creators’ full videos).
2. Find **licensed footage** from authorized providers with verified reuse rights.
3. Produce **original educational** Shorts (script, narration, captions, composited video).
4. Route every Short through **human review** before any publish.
5. Publish approved videos to **YouTube** with correct audience and metadata.
6. Track basic **analytics** to improve topic selection (no automatic re-upload of the same asset).

**Success for MVP (pilot):** 10 approved Shorts published with 100% verified asset rights, zero unapproved uploads, render success ≥95% after retries.

---

## 2. Explicitly out of scope

- Copying viral cartoons or branded characters without clearance.
- Downloading arbitrary YouTube/TikTok user uploads for reuse.
- Bypassing platform or provider technical restrictions.
- Publishing children-directed content without reviewer approval.
- Treating a license alone as guaranteed YouTube monetization eligibility.
- Gathering or storing children’s personal information; targeting or profiling child viewers.

---

## 3. Product decisions (MVP defaults)

| Decision           | MVP choice                   | Notes                                  |
| ------------------ | ---------------------------- | -------------------------------------- |
| Age band           | **3–6**                      | Simple language, visual-first learning |
| Content theme      | **Animals + basic learning** | Colors, counting, habitats, fun facts  |
| Narration language | **English**                  | Additional locales post-MVP            |
| Licensed footage   | **Pexels + Pixabay**         | APIs + license evidence on each asset  |
| Discovery regions  | US, GB, CA, AU, JP, KR       | Configurable filters                   |
| Hosting (dev)      | Docker Compose               | Small production footprint initially   |

Verify YouTube Partner Program availability in the operating country before revenue planning.

---

## 4. Personas

| Persona               | Goals                                                                   |
| --------------------- | ----------------------------------------------------------------------- |
| **Editor / producer** | Find topics, assemble projects, trigger renders, fix script/captions    |
| **Reviewer**          | Approve rights, accuracy, child safety, thumbnail, title, Made for Kids |
| **Admin**             | Connect YouTube OAuth, manage users/roles, view audit logs and quotas   |

---

## 5. Core user journeys

### 5.1 Discover → topic backlog

1. User sets region, language, date range, category.
2. System runs discovery (queued job), scores topics, deduplicates by URL.
3. User browses ranked list and promotes a topic to a new **project**.

**Acceptance:** Filters work; duplicate `source_url` values collapse to one active topic record; discovery failures surface in UI with retry.

### 5.2 License footage → rights-safe asset

1. User searches Pexels/Pixabay from the dashboard (or discovery suggests queries).
2. Each selected asset stores provider, creator, license type, proof URL, and **rights status**.
3. Unknown or incompatible licenses **block** use in render/publish.

**Acceptance:** Asset without `rights_status = cleared` cannot be attached to a project bound for publish; audit event on status changes.

### 5.3 Build Short → render → preview

1. User creates project linked to topic; edits script, audience note, segment timings on assets.
2. Optional: LLM draft script + TTS narration + captions (feature-flagged).
3. User queues render; FFmpeg outputs 1080×1920 H.264/AAC MP4 to object storage.
4. User previews video before submit for review.

**Acceptance:** Valid MP4; ffprobe checks pass; preview URL time-limited; failed jobs show error and allow retry.

### 5.4 Review → approve → publish

1. Reviewer sees queue with checklist (rights, safety, educational claim, metadata).
2. **Approve** records reviewer, timestamp, and checklist snapshot; **reject** returns to draft with reason.
3. Only **approved** projects can publish; upload uses OAuth-connected channel.
4. System stores YouTube `video_id`, publish status, and retryable errors.

**Acceptance:** Publish API returns 403 without approval; Made for Kids flag set per project; every approve/publish in `audit_events`.

### 5.5 Analytics (post-publish)

1. User views uploads list: views, retention (where API provides), publish date.
2. No earnings promises in UI copy.

**Acceptance:** Metrics refresh on demand or scheduled job; missing metrics show “unavailable” not fake zeros.

---

## 6. Functional requirements (MVP modules)

### Discovery

- Filter topics by region, language, date, category.
- Store popularity metrics and source URLs.
- Deduplicate URLs; support manual “ignore” on topics.

### Rights registry

- Per asset: source, author, license, permission evidence, expiry/recheck.
- Policy engine: reject noncommercial-only or incompatible licenses for YouTube commercial use cases.
- Flag recognizable children, brands, music for manual review (metadata + reviewer checklist).

### Project editor

- Draft Short: script, `project_assets` with `start_ms` / `end_ms`, captions JSON or SRT.
- Status machine: `draft` → `in_review` → `approved` | `rejected` → (optional) `published`.

### Rendering

- Queue render jobs (BullMQ); FFmpeg pipeline documented in `VIDEO_PIPELINE.md`.
- Output: vertical MP4; thumbnail generation for review.

### Review

- No upload without explicit approval.
- Immutable audit log for decisions.

### Publishing

- YouTube OAuth 2.0 connect per channel.
- Upload with title, description, tags, category, **Made for Kids** as configured.
- Retry with backoff on transient errors; surface quota errors clearly.

### Analytics

- Track uploads and available YouTube statistics.
- Do not auto-recycle identical uploads.

---

## 7. Non-functional requirements

| Area          | Requirement                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| Security      | RBAC; encrypt OAuth refresh tokens; least-privilege upload scopes             |
| Reliability   | Idempotent job handlers; dead-letter or failed job visibility                 |
| Observability | Sentry errors; OpenTelemetry traces on API and workers                        |
| Compliance    | Child-safety checklist; copyright-first defaults                              |
| Performance   | Discovery/render async; API p95 &lt; 500ms for read paths (excluding uploads) |

---

## 8. Child safety and content policy (product)

Reviewers confirm (checklist):

- No dangerous imitation, frightening imagery, inappropriate language.
- No misleading learning claims.
- No identifiable minors without appropriate rights.
- Accurate **Made for Kids** when content is directed to children.

Full policy: `CONTENT_POLICY.md`.

---

## 9. MVP acceptance tests (summary)

| Test                    | Expected                                                         |
| ----------------------- | ---------------------------------------------------------------- |
| Unknown rights          | Blocks render publish path                                       |
| Missing approval        | Publish rejected                                                 |
| Wrong audience metadata | Blocked by validation + reviewer                                 |
| E2E pilot               | discover → asset → render → approve → publish → track            |
| Manual pilot            | 10 Shorts inspected for quality, attribution, audio, suitability |

---

## 10. Roadmap alignment (6 weeks)

See `TASKS.md` for executable breakdown. Week 1 foundation; **Phase 1 engineering priority: discovery engine + rights registry** before full publish automation.

---

## 11. References

- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- [YouTube monetization policies](https://support.google.com/youtube/answer/1311392)
- [Made for Kids](https://support.google.com/youtube/answer/9528076)
- [Pexels license](https://www.pexels.com/license/)
- [Pixabay license](https://www.pixabay.com/service/license-summary/)
