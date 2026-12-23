# Video Automation Workflow — Discovery, Processing, Upload

End-to-end pipeline from topic signal to YouTube video. Workers use **BullMQ**; binaries in **S3-compatible** storage; transforms via **FFmpeg/ffprobe**.

---

## 1. Pipeline overview

```mermaid
flowchart TB
  subgraph discovery [Discovery queue]
    D1[runRegionalDiscovery]
    D2[scoreTopics]
    D3[dedupeTopics]
  end

  subgraph media [Media queue]
    M1[fetchProviderAsset]
    M2[verifyLicenseSnapshot]
  end

  subgraph render [Render queue]
    R1[downloadSegments]
    R2[normalizeClips]
    R3[compositeTimeline]
    R4[mixAudio]
    R5[burnCaptions]
    R6[encodeMaster]
    R7[thumbnail]
    R8[ffprobeValidate]
  end

  subgraph publish [Publish queue]
    P1[uploadToYoutube]
    P2[syncVideoMetrics]
  end

  D1 --> D2 --> D3
  M1 --> M2
  R1 --> R2 --> R3 --> R4 --> R5 --> R6 --> R7 --> R8
  P1 --> P2
```

**Human gates:** submit review → approve → publish (no automatic publish after render).

---

## 2. Discovery stage

### 2.1 Purpose

Collect **topic ideas** and popularity signals—not downloadable third-party videos for reuse.

### 2.2 Input (`runRegionalDiscovery`)

```json
{
  "regions": ["US", "JP"],
  "language": "en",
  "category": "animals",
  "publishedAfter": "2026-12-01T00:00:00Z",
  "maxResults": 50,
  "discoveryRunId": "uuid"
}
```

### 2.3 YouTube Data API strategy (MVP)

- `search.list` with safe search, video category filters where applicable, regionCode per region.
- Queries seeded from templates: `kids animals learning`, `preschool counting`, localized variants per region.
- Store: `title`, `videoId`, canonical `watch?v=` URL, snippet stats (views if available via videos.list).

### 2.4 Scoring (`scoreTopics`)

Example heuristic (tune in code, unit-test):

```
score = w1 * log10(viewCount + 1) + w2 * recencyBoost(publishedAt) + w3 * titleKeywordMatch
```

### 2.5 Deduplication (`dedupeTopics`)

- Canonicalize URL (strip tracking params).
- Upsert on `source_url`; bump `discovered_at` and merge metrics.

### 2.6 Failure handling

| Error                  | Action                                                 |
| ---------------------- | ------------------------------------------------------ |
| Quota exceeded         | Mark run failed; surface `YOUTUBE_QUOTA_EXCEEDED`      |
| 403/401                | Alert admin; pause scheduled discovery                 |
| Partial region failure | Complete run with warnings in `discovery_runs` payload |

---

## 3. Media / rights stage

### 3.1 Import flow

1. Editor imports asset via API.
2. `fetchProviderAsset`: resolve download URL, optional cache to `storage_key` (encrypted bucket).
3. `verifyLicenseSnapshot`: store `proof_url`, provider license fields, run `RightsPolicyService`.

### 3.2 Provider fetch

- **Pexels:** official API video files; prefer HD vertical when available.
- **Pixabay:** API video URL; respect rate limits.

### 3.3 Local cache policy

- Cache optional for MVP; render step may stream URL to temp file each job.
- Temp directory: `/tmp/kid-shorts/{jobId}/` — always deleted in `finally`.

---

## 4. Render stage

### 4.1 Job input (`composeShort`)

```json
{
  "renderJobId": "uuid",
  "projectId": "uuid",
  "segments": [{ "assetId": "uuid", "startMs": 0, "endMs": 12000, "storageKeyOrUrl": "..." }],
  "script": "...",
  "captions": [{ "startMs": 0, "endMs": 2000, "text": "Hello!" }],
  "narrationStorageKey": null,
  "target": {
    "width": 1080,
    "height": 1920,
    "fps": 30,
    "minDurationMs": 30000,
    "maxDurationMs": 60000
  }
}
```

### 4.2 Per-segment normalize (`normalizeClips`)

For each segment:

1. Input any aspect ratio → scale/crop to **1080×1920** (center crop).
2. Trim with `-ss` / `-to` from `startMs`/`endMs`.
3. Output intermediate: `{jobId}/seg_{n}.mp4` (H.264, yuv420p, 30fps).

Example filter (conceptual):

```
scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920
```

### 4.3 Concatenate (`compositeTimeline`)

```
ffmpeg -f concat -safe 0 -i segments.txt -c copy timeline.mp4
```

If codec mismatch, re-encode concat pass with `libx264 -preset medium -crf 23`.

### 4.4 Narration (`mixAudio`)

- If `narrationStorageKey` present: normalize WAV/MP3 to AAC, duck background (-12dB optional), `amix` or `sidechaincompress`.
- If no narration: optional bed music **only** if asset is cleared for audio (MVP: narration-only default to reduce music rights risk).

### 4.5 Captions (`burnCaptions`)

MVP: generate SRT from `captions` JSON, burn in with `subtitles` filter:

```
subtitles=captions.srt:force_style='FontName=Arial,FontSize=28,PrimaryColour=&HFFFFFF,OutlineColour=&H000000,Outline=2'
```

Post-MVP: optional WebVTT for upload as separate track if YouTube workflow supports.

### 4.6 Master encode (`encodeMaster`)

```
-c:v libx264 -profile:v high -pix_fmt yuv420p -movflags +faststart
-c:a aac -b:a 192k
```

Output: `{env}/projects/{projectId}/renders/{renderJobId}.mp4`

### 4.7 Thumbnail (`generateThumbnail`)

- Frame at 2s or mid-point: `-vf "select=eq(n\,0)"` or `-ss 00:00:02 -vframes 1`
- JPEG 1280×720 for review (may letterbox)—YouTube upload may use separate 9:16 key frame.

### 4.8 Validation (`ffprobeValidate`)

Required checks:

| Check       | Rule                                                              |
| ----------- | ----------------------------------------------------------------- |
| Resolution  | 1080×1920                                                         |
| Video codec | h264                                                              |
| Audio       | aac present if narration expected                                 |
| Duration    | 30s ≤ duration ≤ 60s (warn outside; fail if &lt; 15s or &gt; 90s) |
| File size   | &lt; 500 MB MVP limit                                             |

Store full `ffprobe -show_format -show_streams -of json` on `render_jobs.ffprobe_report`.

### 4.9 Safety checks (automated heuristics, optional MVP)

- Loudness: EBU R128 optional `-af loudnorm`
- Black frame detection at tail — warn in job log

Human child-safety remains in review queue (`CONTENT_POLICY.md`).

---

## 5. Review handoff

Render completion does **not** change project to approved. Editor:

1. Previews presigned URL.
2. Submits for review (`in_review`).

Reviewer checklist stored via API (audit payload).

---

## 6. Publish stage

### 6.1 Preconditions

- `projects.status === approved`
- `render_jobs.status === completed` for selected job
- Valid `channels.oauth_refresh_token`
- Metadata: title, description, `madeForKids`, category (e.g. Education)

### 6.2 Upload (`uploadToYoutube`)

1. Refresh access token from encrypted refresh token.
2. Resumable upload (`videos.insert` with `media` body stream from object storage).
3. Set `status.privacyStatus` and `status.selfDeclaredMadeForKids` per project.
4. Persist `youtube_video_id`, `published_at`; set project `published`.

### 6.3 Idempotency

- Store upload intent hash `(projectId, renderJobId, channelId)`; retry must not create duplicate videos if YouTube already has upload from partial success (query uploads table + YouTube list).

### 6.4 Retries

| Error            | Retry                                  |
| ---------------- | -------------------------------------- |
| 5xx / network    | Exponential backoff, max 5             |
| 401 token        | Refresh once then fail                 |
| 403 quota        | Fail with `YOUTUBE_QUOTA_EXCEEDED`     |
| Invalid metadata | Fail fast; no retry until editor fixes |

### 6.5 Metrics (`syncVideoMetrics`)

- `videos.list` for viewCount
- YouTube Analytics API (if enabled on channel) for retention—optional MVP; null if unavailable

Schedule: daily cron + manual `sync-metrics` button.

---

## 7. Optional AI steps (feature-flagged)

| Step       | When                           | Output                         |
| ---------- | ------------------------------ | ------------------------------ |
| Script LLM | Editor clicks generate         | Script + caption timings draft |
| TTS        | After script approved in draft | `narration.wav` in storage     |

**Rules:**

- No personal data in prompts
- Human edits required before review
- Log prompt version in audit for traceability (not prompt text if sensitive)

---

## 8. Storage layout

```
{env}/
  assets/{assetId}/source.mp4          # optional cache
  projects/{projectId}/
    narration/{version}.wav
    renders/{renderJobId}.mp4
    renders/{renderJobId}.jpg
    license-snapshots/{assetId}.json
```

Lifecycle: delete temp segments immediately; retain renders until upload success + 30 days (configurable).

---

## 9. Observability

Log fields: `correlationId`, `queue`, `jobName`, `projectId`, `renderJobId`, `attempt`, `durationMs`.

Spans: each FFmpeg invocation as child span with exit code.

Sentry: capture FFmpeg stderr tail (truncated) on failure.

---

## 10. Testing

| Test           | Method                               |
| -------------- | ------------------------------------ |
| Normalize crop | Golden ffprobe on sample fixture     |
| Duration guard | Unit tests on validator              |
| Concat         | Integration with 2-segment fixture   |
| Publish        | Mock YouTube client in CI            |
| E2E            | Docker worker + MinIO + test project |

---

## 11. Related documents

- `API_SPEC.md` — render/publish endpoints
- `CONTENT_POLICY.md` — what may enter the pipeline
- `ARCHITECTURE.md` — queue topology
