# UI/UX Guidelines — Admin Dashboard

**Stack:** Next.js App Router, Tailwind CSS  
**Users:** Internal editors, reviewers, admins (desktop-first; responsive tablet minimum)

---

## 1. Design principles

1. **Compliance visible** — Rights status and review state are never hidden behind secondary screens.
2. **Fail loud** — Blocked actions show _why_ (error code + plain language), not silent disabled buttons without tooltip.
3. **Short operator paths** — Discovery → project → render → review → publish in ≤5 primary nav areas.
4. **No dark patterns** — No “auto-publish”, no earnings estimates, no child-audience targeting tools.

---

## 2. Visual language

### 2.1 Tone

Friendly professional: calm colors, clear typography, suited to long review sessions—not childish UI (operators are adults).

### 2.2 Color tokens (implemented in `apps/web/src/app/globals.css`)

| Token                | Hex                   | Use                       |
| -------------------- | --------------------- | ------------------------- |
| `paper`              | `#F4F6F9`             | Page background           |
| `paper-raised`       | `#FFFFFF`             | Sidebar, panels           |
| `ink`                | `#1E3344`             | Primary text              |
| `ink-muted`          | `#5A6F7D`             | Secondary text            |
| `mist`               | `#D4DDE5`             | Borders, connectors       |
| `tide` / `tide-deep` | `#1F6B7A` / `#15525E` | Primary actions           |
| `kelp`               | `#2F7A4F`             | Cleared rights, published |
| `dusk`               | `#9A7B2C`             | Warnings, empty states    |
| `ember`              | `#B5443A`             | Blocked, reject           |

### 2.3 Typography

- **Display:** Literata (`font-display`) — headlines, counts in pipeline
- **UI:** Sora (`font-sans`) — nav, body, buttons
- **Body:** ~15px / relaxed line-height; keep line length under ~38–40rem for prose
- **Monospace:** job IDs and error codes only when needed (`font-mono text-xs`)

### 2.4 Spacing and layout

- Max content width: `max-w-7xl mx-auto px-4 md:px-6`
- Card pattern: `rounded-lg border bg-white shadow-sm p-4 md:p-6`
- Minimum touch target: 40px height for buttons on tablet

### 2.5 Icons

Local nav icons in `apps/web/src/components/icons.tsx` (1.75px stroke); pair icon + label on primary nav. Optional: add `lucide-react` later via `pnpm --filter @kid-shorts/web add lucide-react`.

---

## 3. Information architecture

```mermaid
flowchart TB
  subgraph nav [Primary navigation]
    Dashboard[Dashboard]
    Discover[Discover]
    Assets[Assets]
    Projects[Projects]
    Review[Review queue]
    Publish[Uploads]
    Settings[Settings]
  end

  Discover --> TopicList[Topic list]
  TopicList --> NewProject[New project]

  Projects --> ProjectList[Project list]
  ProjectList --> Editor[Project editor]

  Review --> ReviewDetail[Review detail]

  Settings --> Channels[YouTube channels]
  Settings --> Users[Users admin only]
  Settings --> Audit[Audit log admin]
```

### Route map (suggested)

| Path                     | Screen                      |
| ------------------------ | --------------------------- |
| `/`                      | Dashboard KPIs              |
| `/discover`              | Topic list + run discovery  |
| `/discover/runs/:id`     | Discovery run status        |
| `/assets`                | Registry + search/import    |
| `/projects`              | All projects by status tabs |
| `/projects/new`          | Create project              |
| `/projects/[id]`         | Editor (draft/rejected)     |
| `/projects/[id]/preview` | Render preview              |
| `/review`                | Queue                       |
| `/review/[id]`           | Checklist + approve/reject  |
| `/uploads`               | Published/failed uploads    |
| `/uploads/[id]`          | Metrics detail              |
| `/settings/channels`     | OAuth connect               |
| `/settings/users`        | Admin                       |
| `/settings/audit`        | Admin                       |

---

## 4. Global shell

### 4.1 Header

- Product name: **Kids Shorts Studio** (working title)
- Environment badge: `DEV` / `STAGING` (not in prod)
- User menu: email, role, logout

### 4.2 Sidebar (desktop)

Icons + labels; collapsible to icons-only ≥1024px.  
Active route: `bg-primary/10 border-l-2 border-primary`.

### 4.3 Breadcrumbs

Use on project and review depth: `Projects / Counting dolphins / Preview`

---

## 5. Key screens

### 5.1 Dashboard `/`

| Widget          | Content                                         |
| --------------- | ----------------------------------------------- |
| Pipeline counts | draft / in_review / approved / published        |
| Recent failures | Failed render/upload with link                  |
| Pilot progress  | X / 10 approved Shorts (configurable target)    |
| Quota hint      | YouTube/Pexels status if API exposes (optional) |

No revenue widgets.

### 5.2 Discover `/discover`

**Filters (sticky top bar):** region multiselect, language, category, date range, sort by score.

**Actions:** `Run discovery` → modal confirming API quota use → redirect to run status.

**Topic row:**

- Title (link opens source URL in new tab with `rel="noopener"`)
- Region, language, score badge
- `Create project` | `Ignore`

**Empty state:** illustration + “Run discovery to populate topics”.

### 5.3 Assets `/assets`

**Tabs:** Search providers | Imported registry

**Search tab:** query input, provider toggle, grid of cards (thumbnail, duration, creator).  
`Import` → toast “Importing… rights check running” → refresh registry.

**Registry tab:** table with filters on `rightsStatus`.  
Badges:

| Status       | Color |
| ------------ | ----- |
| cleared      | green |
| needs_review | amber |
| blocked      | red   |
| unknown      | slate |

### 5.4 Project editor `/projects/[id]`

**Layout:** two column on `lg+`

| Left                                         | Right                       |
| -------------------------------------------- | --------------------------- |
| Metadata form (title, description, audience) | Segment timeline            |
| Script textarea                              | Asset picker + trim handles |
| Captions editor (line list or SRT upload)    | Duration meter 30–60s       |

**Audience:** radio `Made for Kids` / `Not made for kids` with link to YouTube help (external).

**Footer actions:**

- `Save draft`
- `Generate script` (if flag)—secondary
- `Render` — primary when segments valid
- `Submit for review` — enabled when latest render completed + duration OK

**Rights banner:** if any segment not `cleared`, sticky warning bar.

### 5.5 Preview `/projects/[id]/preview`

- HTML5 video player (presigned URL)
- Render metadata: resolution, duration, job id
- Link back to editor | `Submit for review`

### 5.6 Review queue `/review`

Table: title, editor, submitted at, segment count, rights summary (all cleared badge).

### 5.7 Review detail `/review/[id]`

Split view:

- Left: video + thumbnail
- Right: checklist (all required to approve):

  - [ ] Rights verified for every clip
  - [ ] Child safety
  - [ ] Educational claims accurate
  - [ ] Title acceptable
  - [ ] Thumbnail acceptable
  - [ ] Made for Kids setting correct

- Script + captions read-only below
- `Approve` (primary, disabled until all checked) | `Reject` (requires reason modal)

### 5.8 Uploads `/uploads`

Table: title, channel, status, YouTube link, views, last sync.

**Publish flow** from approved project: modal select channel → confirm metadata → show upload progress (poll).

### 5.9 Settings — Channels

Card per channel: avatar, title, connected date, `Disconnect`.  
`Connect YouTube` → OAuth popup/redirect.

---

## 6. Components (shared)

| Component       | Behavior                                              |
| --------------- | ----------------------------------------------------- |
| `StatusBadge`   | Maps project/upload/job enums to color + label        |
| `RightsBadge`   | assets rights_status                                  |
| `ConfirmDialog` | Destructive: ignore topic, reject, disconnect channel |
| `JobProgress`   | Poll every 2s while queued/active; stop on terminal   |
| `ErrorAlert`    | Shows `code` + message + “Copy details” for support   |
| `EmptyState`    | Icon, title, description, CTA                         |
| `DataTable`     | Sortable headers, pagination, row actions             |

---

## 7. Forms and validation

- Inline errors under fields; summary on submit failure
- Title max 100 chars (YouTube constraint); description max 5000 with counter
- Trim windows: `startMs < endMs`; show segment duration sum vs target 30–60s
- Disable publish/approve buttons with tooltip listing blockers (accessibility: `aria-describedby`)

---

## 8. Accessibility (WCAG 2.1 AA target)

- Color is not the only signal (icons + text on badges)
- Focus rings visible on all interactive elements
- Video player: keyboard controls; captions preview in editor readable at 200% zoom
- Review checklist: native `<input type="checkbox">` with `<label>`

---

## 9. Loading and empty states

- Skeleton loaders on list pages
- Optimistic UI only for save draft—not for approve/publish
- Long jobs: non-blocking toast + badge on project row “Rendering…”

---

## 10. Copy guidelines

| Avoid                     | Prefer                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------- |
| “Guaranteed monetization” | “Meets platform metadata requirements; monetization reviewed by YouTube separately” |
| “Copyright free”          | “License verified for our use per provider terms”                                   |
| “Kids tracking”           | “Made for Kids audience setting”                                                    |

---

## 11. Responsive breakpoints

| Breakpoint | Behavior                   |
| ---------- | -------------------------- |
| `< md`     | Sidebar → hamburger drawer |
| `md`       | Tables → horizontal scroll |
| `lg+`      | Editor split pane          |

---

## 12. Related documents

- `PRD.md` — journeys
- `API_SPEC.md` — data shapes for forms
- `CONTENT_POLICY.md` — checklist wording for reviewers
