# AI & Developer Agent Instructions

This file defines how humans and coding agents implement **Kids Shorts Discovery & Publishing Platform**. Read `PRD.md` and `ARCHITECTURE.md` before making structural changes.

---

## 1. Mission

Build a **compliance-first** pipeline: licensed assets, original educational value, human review, then YouTube publish. When in doubt, **block publication** and surface a clear error to operators.

---

## 2. Repository conventions

### 2.1 Monorepo

- Package manager: **pnpm** workspaces (preferred) or npm workspaces if already chosen in Week 1.
- TypeScript **strict** everywhere.
- Shared types live in `packages/shared`; do not duplicate enums between web and API.

### 2.2 Naming

- Files: `kebab-case` for non-class files; NestJS classes `PascalCase`.
- DB tables: `snake_case` plural (`topics`, `render_jobs`).
- API routes: plural nouns (`/topics`, `/projects/:id/render`).
- Environment variables: `SCREAMING_SNAKE_CASE`, prefixed `KID_SHORTS_` or per-app `API_` / `WEB_`.

### 2.3 Branches and commits

- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`.
- One logical change per commit; migrations in dedicated commits when possible.

---

## 3. Do / do not

| Do                                                    | Do not                                                 |
| ----------------------------------------------------- | ------------------------------------------------------ |
| Verify `rights_status` before render/publish          | Download random YouTube/TikTok videos for reuse        |
| Require reviewer approval for publish                 | Auto-publish on render success                         |
| Log approve/publish to `audit_events`                 | Store OAuth tokens in plaintext                        |
| Use server-side API keys for Pexels/Pixabay           | Expose provider keys to the browser                    |
| Set Made for Kids accurately from `projects.audience` | Guess audience to maximize reach                       |
| Fail closed on unknown licenses                       | Assume Creative Commons covers music/characters        |
| Idempotent job handlers (safe retries)                | Duplicate YouTube uploads on retry without idempotency |
| Write tests for status transitions and rights policy  | Skip negative tests for publish guards                 |

---

## 4. Backend (NestJS) rules

- **Controllers:** thin; delegate to services.
- **Services:** business logic, rights policy, state machine for `projects.status`.
- **Guards:** RBAC on mutating routes; separate `ReviewerGuard` for approve.
- **DTOs:** `class-validator` on all inputs; align with `packages/shared` types.
- **Jobs:** payload includes `projectId`, `actorId`, `correlationId`; never trust client-supplied rights status.
- **Migrations:** TypeORM migrations only; no `synchronize: true` in production.

### Project status machine (enforce in one service)

```
draft → in_review → approved → published
                 ↘ rejected → draft
```

Illegal transitions throw `409 Conflict` with stable error codes (e.g. `PROJECT_NOT_APPROVED`).

---

## 5. Frontend (Next.js) rules

- App Router; Tailwind for styling (see `UI_UX.md`).
- For new UI or visual redesigns, follow `.cursor/skills/frontend-design/SKILL.md` (distinctive typography; never Inter/Roboto/Open Sans/Lato as primary UI fonts).
- All mutations through API client; handle 403/409 with operator-friendly messages.
- Preview video via presigned URLs only; no public bucket ACLs.
- Review queue shows checklist fields required before approve button enables.

---

## 6. Workers and FFmpeg

- Render logic in dedicated processor class; FFmpeg args versioned in repo.
- Always run ffprobe validation after encode; store result on `render_jobs`.
- Clean up temp files in `finally` blocks.
- Timeouts per job type (render > discovery).

---

## 7. Testing expectations

| Layer       | Focus                                                                                  |
| ----------- | -------------------------------------------------------------------------------------- |
| Unit        | `RightsPolicyService`, topic dedupe/scoring, status transitions, publish authorization |
| Integration | Provider rate limits, queue retries, storage upload failure                            |
| E2E         | discover → asset → render → approve → publish (mock YouTube in CI)                     |
| Negative    | unknown rights, missing approval, bad metadata block publish                           |

Use test fixtures for license JSON snapshots; do not call real YouTube in unit tests.

---

## 8. Security checklist (every PR touching auth/publish)

- [ ] Tokens encrypted at rest
- [ ] RBAC on endpoint
- [ ] Audit event for sensitive actions
- [ ] No secrets in logs or frontend
- [ ] Input validation on all POST bodies

---

## 9. Documentation

When adding endpoints or entities, update:

- `DATABASE.md` for schema changes
- `API_SPEC.md` for new endpoints
- `TASKS.md` — mark tasks done or add follow-ups

Do not create new specification markdown outside `docs/` unless the user or `TASKS.md` explicitly calls for it.

---

## 10. Phase 1 implementation order

Follow `TASKS.md`. **Start with discovery + rights registry** before polish on analytics or optional AI.

1. Monorepo, Compose, auth, base entities
2. Discovery jobs + topic UI
3. Asset search + rights policy
4. Projects + render
5. Review + YouTube OAuth/upload
6. Analytics + pilot hardening

---

## 11. Questions to escalate to product owner

- Changing age band, primary language, or allowed license types
- Enabling auto-publish or reducing reviewer requirements
- Adding new media providers without license documentation
- Storing any data that could identify child viewers

Default MVP answers are in `PRD.md` §3.

---

## 12. Official references

Keep implementation aligned with current provider docs linked from `PRD.md` §11.
