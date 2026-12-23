# FFmpeg scripts & presets

Versioned render settings for the **render** BullMQ queue. Workers read these paths at job runtime.

| Path                              | Purpose                                         |
| --------------------------------- | ----------------------------------------------- |
| `presets/vertical-1080-h264.json` | 9:16 Shorts master (see docs/VIDEO_PIPELINE.md) |

Object storage key pattern: `{env}/projects/{projectId}/renders/{jobId}.mp4` (ARCHITECTURE.md §5).
