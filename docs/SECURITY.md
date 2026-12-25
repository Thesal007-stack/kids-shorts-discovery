# Security Requirements — MVP

Internal admin platform handling OAuth tokens, licensed media, and children-directed publishing metadata. **Default posture: fail closed.**

---

## 1. Threat model (summary)

| Threat                       | Mitigation                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------- |
| Stolen session / JWT         | HTTP-only cookies, short TTL, secure flags, rotation                            |
| Leaked provider API keys     | Server-only; env vars; never in `apps/web` bundle                               |
| Stolen YouTube refresh token | Encrypt at rest; narrow OAuth scopes; channel owner binding                     |
| Unauthorized publish         | RBAC + approved status + audit                                                  |
| IDOR on projects/uploads     | Owner/editor org scope; UUID IDs; authorize every route                         |
| SSRF from asset URLs         | Allowlist Pexels/Pixabay hostnames on fetch                                     |
| Malicious upload file        | Renders from our pipeline only; no user-supplied arbitrary ffmpeg graphs in MVP |
| Child privacy violation      | No child PII; no analytics on child viewers                                     |

---

## 2. Authentication

### 2.1 MVP approach

**Recommended:** email + password with **HTTP-only session cookie** (`SameSite=Lax`, `Secure` in production).

**Implementation (MVP):** Postgres-backed sessions via `connect-pg-simple` table `sessions`; cookie name `kid_shorts.sid`; 7-day rolling `maxAge`. Login regenerates session id after password check.

**Alternative:** JWT access token (15m) + refresh token (HTTP-only cookie, 7d).

### 2.2 Password storage

- Argon2id (preferred) or bcrypt (cost ≥ 12)
- Minimum length 12; breach check optional (Have I Been Pwned k-anonymity)

### 2.3 Session invalidation

- Logout clears server session
- Password change invalidates all sessions
- Admin can deactivate user (post-MVP flag on `users`)

### 2.4 Brute force

- Rate limit `POST /auth/login`: 10 attempts / 15 min / IP + email lockout message (generic “Invalid credentials”)

---

## 3. Authorization (RBAC)

| Resource            | admin | editor | reviewer   |
| ------------------- | ----- | ------ | ---------- |
| discoveries/run     | ✓     | ✓      | —          |
| assets import       | ✓     | ✓      | —          |
| projects CRUD draft | ✓     | ✓      | read       |
| render              | ✓     | ✓      | —          |
| submit-review       | ✓     | ✓      | —          |
| approve/reject      | ✓     | —      | ✓          |
| publish             | ✓     | ✓      | —          |
| channels OAuth      | ✓     | own    | —          |
| users / audit       | ✓     | —      | read audit |

Enforce in NestJS guards; duplicate critical checks in services (publish, approve).

---

## 4. API security

### 4.1 Transport

- TLS 1.2+ in production
- HSTS enabled at reverse proxy

### 4.2 CORS

- Allow only `WEB_ORIGIN` (e.g. `http://localhost:4200`, production admin URL)
- Credentials: true if cookie sessions

### 4.3 Headers (Helmet)

- `Content-Security-Policy` for web app (default-src restrictive)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`

### 4.4 Input validation

- `class-validator` on all DTOs
- Reject unknown properties (`whitelist: true`, `forbidNonWhitelisted: true`)
- Max JSON body size: 1 MB (except separate upload endpoints to storage)

### 4.5 Rate limiting

| Endpoint class | Limit            |
| -------------- | ---------------- |
| Auth login     | 10 / 15 min      |
| Discovery run  | 5 / hour / user  |
| Asset search   | 60 / min / user  |
| Read APIs      | 300 / min / user |
| Publish        | 10 / hour / user |

Implement via Redis sliding window or `@nestjs/throttler`.

### 4.6 Idempotency

`Idempotency-Key` header on render/publish (see `API_SPEC.md`).

---

## 5. Secrets management

| Secret                                       | Storage                |
| -------------------------------------------- | ---------------------- |
| `DATABASE_URL`                               | env / Docker secrets   |
| `REDIS_URL`                                  | env                    |
| `SESSION_SECRET` / `JWT_SECRET`              | env, ≥ 32 bytes random |
| `OAUTH_TOKEN_ENCRYPTION_KEY`                 | env, AES-256 key       |
| `PEXELS_API_KEY`, `PIXABAY_API_KEY`          | env                    |
| `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET` | env                    |
| S3 access keys                               | env                    |

- Never commit `.env`; provide `.env.example`
- Rotate keys on staff departure or suspected leak
- Production: prefer secret manager (Vault, AWS SSM) post-MVP

---

## 6. OAuth (YouTube)

### 6.1 Scopes (least privilege)

Request minimum for upload + read channel:

- `https://www.googleapis.com/auth/youtube.upload`
- `https://www.googleapis.com/auth/youtube.readonly` (channel identity)

Avoid full `youtube.force-ssl` unless required.

### 6.2 Token storage

- Store **refresh token** encrypted: AES-256-GCM with `OAUTH_TOKEN_ENCRYPTION_KEY`
- Persist: `ciphertext`, `iv`, `tag` (or single enc blob column as documented in `DATABASE.md`)
- Access tokens: memory-only in worker during job

### 6.3 OAuth CSRF

- `state` parameter random, single-use, stored in Redis with 10m TTL
- Validate on callback

### 6.4 Disconnect

- Delete local channel row and ciphertext
- Document that operators revoke app access in Google Account settings

---

## 7. Object storage

- Private buckets; no public ACL
- Presigned URLs: ≤ 15 minutes for preview
- IAM: API/worker role write to `projects/*`; web never gets write keys

---

## 8. Worker and FFmpeg security

- Run workers as non-root user in container
- Fixed FFmpeg argument builders—no shell interpolation with user strings
- Caption text sanitized (strip control chars) before writing SRT
- Disk quotas on temp directory

---

## 9. Logging and audit

### 9.1 Audit log (mandatory)

Append-only `audit_events` for:

- login failure spikes (aggregate, not per-attempt PII flood)
- asset rights override
- approve / reject
- publish start / success / fail
- channel connect / disconnect

### 9.2 Application logs

- Do **not** log: passwords, tokens, presigned URLs, full OAuth responses
- Do log: `actorId`, `projectId`, `action`, `code`, correlation ID

### 9.3 Retention

- Audit: 2 years (configurable)
- App logs: 30–90 days

---

## 10. Dependency and supply chain

- Lockfile committed (`pnpm-lock.yaml`)
- CI: `npm audit` or OSV scan on PR
- Pin Docker base images by digest in production

---

## 11. Data protection

- Postgres: encrypted volume at rest (hosting provider)
- Backups encrypted; test restore quarterly
- No children's personal data in schema; COPPA-aligned operator practices (see `CONTENT_POLICY.md`)

---

## 12. Incident response (lightweight)

1. Revoke sessions and rotate `SESSION_SECRET` / encryption key (requires OAuth re-connect)
2. Disable publish via feature flag `PUBLISH_ENABLED=false`
3. Preserve audit logs before redeploy
4. Notify owner if provider keys or tokens exposed

---

## 13. Security checklist before production pilot

- [ ] TLS and HSTS
- [ ] Cookie flags Secure + HttpOnly
- [ ] RBAC tests for publish/approve
- [ ] Encryption verified for refresh tokens
- [ ] CORS limited to admin origin
- [ ] Rate limits enabled
- [ ] Sentry scrubbing rules for tokens
- [ ] `.env` not in image layers

---

## 14. Related documents

- `API_SPEC.md` — auth endpoints
- `AGENTS.md` — PR security checklist
- `CONTENT_POLICY.md` — compliance context
