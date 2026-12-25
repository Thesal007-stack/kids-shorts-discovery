import type { Topic } from '@kid-shorts/db';
import type { TopicDto } from '@kid-shorts/shared';
import { parseTopicScore } from '@kid-shorts/shared';

export function toTopicDto(topic: Topic): TopicDto {
  return {
    id: topic.id,
    region: topic.region,
    language: topic.language,
    category: topic.category,
    title: topic.title,
    sourceUrl: topic.sourceUrl,
    sourcePlatform: topic.sourcePlatform,
    externalId: topic.externalId,
    score: parseTopicScore(topic.score),
    metrics: topic.metrics,
    discoveredAt: topic.discoveredAt.toISOString(),
    ignoredAt: topic.ignoredAt?.toISOString() ?? null,
  };
}
