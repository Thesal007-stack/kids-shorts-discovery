const DEFAULT_KEYWORDS = ['kids', 'children', 'preschool', 'learning', 'animals'];

export type TopicScoreInput = {
  viewCount: number;
  publishedAt: Date;
  title: string;
  category?: string;
};

/** Heuristic from VIDEO_PIPELINE.md §2.4 */
export function scoreTopic(input: TopicScoreInput): number {
  const w1 = 1.0;
  const w2 = 0.5;
  const w3 = 0.3;

  const viewTerm = w1 * Math.log10(Math.max(input.viewCount, 0) + 1);
  const recencyBoost = w2 * recencyScore(input.publishedAt);
  const titleMatch = w3 * titleKeywordScore(input.title, input.category);

  const raw = viewTerm + recencyBoost + titleMatch;
  return Math.round(raw * 10000) / 10000;
}

function recencyScore(publishedAt: Date): number {
  const days = (Date.now() - publishedAt.getTime()) / (1000 * 60 * 60 * 24);
  if (days <= 7) {
    return 1;
  }
  if (days <= 30) {
    return 0.6;
  }
  if (days <= 90) {
    return 0.3;
  }
  return 0.1;
}

function titleKeywordScore(title: string, category?: string): number {
  const lower = title.toLowerCase();
  const tokens = [...DEFAULT_KEYWORDS];
  if (category) {
    tokens.push(category.toLowerCase());
  }
  const hits = tokens.filter((t) => lower.includes(t)).length;
  return Math.min(hits / 3, 1);
}

/** Canonical YouTube watch URL for dedupe — VIDEO_PIPELINE.md §2.5 */
export function canonicalizeTopicSourceUrl(url: string): string {
  const trimmed = url.trim();
  const youtuBe = /youtu\.be\/([A-Za-z0-9_-]{6,})/i.exec(trimmed);
  if (youtuBe?.[1]) {
    return `https://www.youtube.com/watch?v=${youtuBe[1]}`;
  }
  const watch = /[?&]v=([A-Za-z0-9_-]{6,})/.exec(trimmed);
  if (watch?.[1]) {
    return `https://www.youtube.com/watch?v=${watch[1]}`;
  }
  const shorts = /\/shorts\/([A-Za-z0-9_-]{6,})/.exec(trimmed);
  if (shorts?.[1]) {
    return `https://www.youtube.com/watch?v=${shorts[1]}`;
  }
  return trimmed;
}

export function buildYoutubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function parseTopicScore(score: string | number | null | undefined): number | null {
  if (score === null || score === undefined) {
    return null;
  }
  const n = typeof score === 'number' ? score : Number(score);
  return Number.isFinite(n) ? n : null;
}
