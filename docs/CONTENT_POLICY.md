# Content & Copyright Policy — Kids Shorts Platform

**Applies to:** all operators, automated jobs, and published YouTube output  
**MVP audience setting:** Made for Kids (ages 3–6), English, educational animals/learning theme

This policy supplements legal advice—it does not replace counsel. When uncertain, **do not publish**.

---

## 1. Core principles

1. **Copyright first** — Treat every video, image, sound, and character as protected unless reuse is verified with evidence on record.
2. **Licensed stock only** — Footage and stills come from approved providers (MVP: Pexels, Pixabay) imported through the rights registry.
3. **Original educational value** — Scripts, narration, and structure must add teaching intent; repackaging trending clips without transformation is prohibited.
4. **Human review mandatory** — No upload without reviewer approval and completed checklist.
5. **Platform honesty** — Accurate titles, Made for Kids settings, and no misleading learning or safety claims.

---

## 2. Prohibited sources and uses

| Prohibited                        | Examples                                                           |
| --------------------------------- | ------------------------------------------------------------------ |
| Scraping YouTube/TikTok for reuse | Downloading viral kids videos to reupload                          |
| Cartoon / brand rip-offs          | Disney-style characters, branded toys without license              |
| User-generated social clips       | Random “kid reaction” or meme compilations                         |
| NC-only or unclear licenses       | Assets marked noncommercial-only if channel monetization is a goal |
| Circumventing DRM or API bans     | Scripted evasion of provider ToS                                   |
| Unreviewed children’s content     | Any Short skipping the review queue                                |

**License on provider site ≠ YouTube monetization approval.** YouTube applies separate reused/repetitive content policies.

---

## 3. Approved footage (MVP)

### 3.1 Pexels

- Use API and abide by [Pexels License](https://www.pexels.com/license/).
- Store `proof_url` and creator attribution fields.
- Verify no bundled audio with unclear rights if music is included—prefer clips with narration-only in MVP.

### 3.2 Pixabay

- Use API and abide by [Pixabay License](https://pixabay.com/service/license-summary/).
- Note content license vs Pixabay Audio license if audio used.

### 3.3 Rights states (system)

| Status         | Meaning                                | Use in project                           |
| -------------- | -------------------------------------- | ---------------------------------------- |
| `unknown`      | Not evaluated                          | **Block**                                |
| `blocked`      | Incompatible or policy violation       | **Block**                                |
| `needs_review` | Ambiguous (brand, child visible, etc.) | **Block for MVP** until manually cleared |
| `cleared`      | Policy engine + evidence OK            | Allow                                    |

Admin/reviewer override of rights requires audit entry and written `rightsNotes`.

---

## 4. Original content requirements

Each Short should include **meaningful editorial work**:

- Age-appropriate script (3–6) with clear learning goal (count, color, animal fact, habitat).
- Voice narration recorded or TTS with human-edited final script.
- Timed captions aligned to narration.
- Editorial choice of clips and order—not a single uninterrupted stock clip with title only.

**Minimum duration:** 30 seconds. **Maximum:** 60 seconds (MVP).

---

## 5. Children's safety checklist (reviewer)

Reviewers must confirm **all** before approve:

### 5.1 Safety and wellbeing

- [ ] No content that could encourage dangerous imitation (choking hazards, unsupervised water, traffic, weapons, harmful substances).
- [ ] No frightening or violent imagery inappropriate for preschool (graphic injury, horror, aggressive behavior presented as funny).
- [ ] No sexual or sexually suggestive content.
- [ ] No profanity, slurs, or cruel humor targeting individuals or groups.
- [ ] No depiction of bullying or humiliation as entertainment.

### 5.2 Accuracy and trust

- [ ] Educational claims are simple and factually correct for the age group.
- [ ] No guaranteed outcomes (“your child will read in 7 days”).
- [ ] Species/habitat facts are reasonable (or framed as “story time” if fictional).

### 5.3 People and privacy

- [ ] No identifiable minors unless stock license explicitly permits and reviewer documents justification.
- [ ] No collection of viewer personal information in video CTAs (no “comment your age/address”).

### 5.4 Visual and audio

- [ ] No unrecognized commercial logos or characters dominating the frame without clearance.
- [ ] Music (if any) is licensed through the same asset or separate cleared track—MVP default is narration-first.
- [ ] Audio levels safe for young listeners (no sudden loud sounds intended to startle).

### 5.5 YouTube metadata

- [ ] **Made for Kids** setting matches content (MVP default: ON).
- [ ] Title and thumbnail are not clickbait, scary, or misleading.
- [ ] Description includes appropriate attribution to stock providers where required by license.

---

## 6. YouTube compliance

### 6.1 Made for Kids

Follow [YouTube Made for Kids guidance](https://support.google.com/youtube/answer/9528076).

- Expect limitations: personalized ads off, some features disabled.
- Do not try to game audience settings to maximize ad types.

### 6.2 Monetization and reused content

Follow [YouTube monetization policies](https://support.google.com/youtube/answer/1311392).

- Original educational framing reduces risk but **does not guarantee** YPP or ad suitability.
- Do not republish materially the same Short repeatedly to manipulate metrics.

### 6.3 API use

- Use official [YouTube Data API](https://developers.google.com/youtube/v3) within quota.
- OAuth uploads only to channels explicitly connected by the organization.

---

## 7. Attribution

Store in project/description templates:

**Example (adjust per license):**

> Stock footage from Pexels / Pixabay. Contributors: {creator names}.  
> Learning short for preschool audiences. Not affiliated with YouTube.

Follow each provider’s attribution requirements if they mandate link or name in description.

---

## 8. Music and third-party audio

| Case                                  | Policy                                                             |
| ------------------------------------- | ------------------------------------------------------------------ |
| Narration only                        | Preferred for MVP                                                  |
| Audio embedded in Pexels/Pixabay clip | Allowed only if license covers distribution on YouTube             |
| Commercial music                      | Prohibited unless separate sync license                            |
| AI voice                              | Disclose internally; human review for mispronunciation and content |

---

## 9. Topics from discovery

Discovery uses YouTube **topics as signals** only:

- Do **not** download or re-use discovered videos.
- Do not mirror thumbnails, titles, or scripts verbatim from discovered videos.
- Use discovery to inspire **original** angles (e.g. trend “sea turtles” → our script “count sea turtles 1–5”).

---

## 10. Data and child viewers

- Platform is for **internal operators**, not child login accounts.
- Do not build features to profile, message, or collect data from child viewers.
- Analytics: channel-level aggregates only; no attempt to identify minors.

---

## 11. Enforcement

| Violation                      | Action                                      |
| ------------------------------ | ------------------------------------------- |
| Blocked asset in project       | System prevents render/publish              |
| Checklist failure              | Reject to draft with reason                 |
| Repeat policy breach           | Admin suspends editor account               |
| Published violation discovered | Unlist via YouTube; post-mortem audit entry |

---

## 12. Pilot quality bar (10 Shorts)

Before marking MVP pilot complete, owner manually verifies each published Short for:

- License evidence on every clip
- Script accuracy and age fit
- Audio rights
- Thumbnail/title honesty
- Made for Kids correctly set

---

## 13. Official references

- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- [YouTube monetization policies](https://support.google.com/youtube/answer/1311392)
- [Made for Kids](https://support.google.com/youtube/answer/9528076)
- [Pexels license](https://www.pexels.com/license/)
- [Pixabay content license](https://pixabay.com/service/license-summary/)

---

## 14. Related documents

- `PRD.md` — product acceptance
- `VIDEO_PIPELINE.md` — technical stages
- `UI_UX.md` — reviewer checklist UI
- `SECURITY.md` — data and token handling
