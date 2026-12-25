import { Topic } from '@kid-shorts/db';
import type { TopicMetrics } from '@kid-shorts/shared';
import {
  canonicalizeTopicSourceUrl,
  scoreTopic,
} from '@kid-shorts/shared';
import type { DataSource } from 'typeorm';
import type { YoutubeDiscoveredVideo } from './youtube.client';
import { videoToSourceUrl } from './youtube.client';

export type UpsertTopicInput = {
  region: string;
  language: string;
  category: string | null;
  video: YoutubeDiscoveredVideo;
};

export async function upsertDiscoveredTopic(
  dataSource: DataSource,
  input: UpsertTopicInput,
): Promise<'created' | 'updated'> {
  const sourceUrl = canonicalizeTopicSourceUrl(videoToSourceUrl(input.video.videoId));
  const discoveredAt = new Date();
  const metrics: TopicMetrics = {
    viewCount: input.video.viewCount,
    likeCount: input.video.likeCount,
    commentCount: input.video.commentCount,
    publishedAt: input.video.publishedAt.toISOString(),
  };
  const score = scoreTopic({
    viewCount: input.video.viewCount,
    publishedAt: input.video.publishedAt,
    title: input.video.title,
    category: input.category ?? undefined,
  });

  const repo = dataSource.getRepository(Topic);
  const existing = await repo.findOne({
    where: { sourceUrl },
  });

  if (existing && existing.ignoredAt === null) {
    existing.region = input.region;
    existing.language = input.language;
    existing.category = input.category;
    existing.title = input.video.title;
    existing.sourcePlatform = 'youtube';
    existing.externalId = input.video.videoId;
    existing.score = String(score);
    existing.metrics = metrics;
    existing.discoveredAt = discoveredAt;
    await repo.save(existing);
    return 'updated';
  }

  if (existing && existing.ignoredAt !== null) {
    await repo.save(
      repo.create({
        region: input.region,
        language: input.language,
        category: input.category,
        title: input.video.title,
        sourceUrl,
        sourcePlatform: 'youtube',
        externalId: input.video.videoId,
        score: String(score),
        metrics,
        discoveredAt,
        ignoredAt: null,
      }),
    );
    return 'created';
  }

  await repo.save(
    repo.create({
      region: input.region,
      language: input.language,
      category: input.category,
      title: input.video.title,
      sourceUrl,
      sourcePlatform: 'youtube',
      externalId: input.video.videoId,
      score: String(score),
      metrics,
      discoveredAt,
      ignoredAt: null,
    }),
  );
  return 'created';
}