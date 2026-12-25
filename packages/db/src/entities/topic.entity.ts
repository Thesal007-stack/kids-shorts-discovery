import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { TopicMetrics } from '@kid-shorts/shared';

@Entity('topics')
export class Topic {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'char', length: 2 })
  region!: string;

  @Column({ type: 'text' })
  language!: string;

  @Column({ type: 'text', nullable: true })
  category!: string | null;

  @Column({ type: 'text', nullable: true })
  title!: string | null;

  @Column({ name: 'source_url', type: 'text' })
  sourceUrl!: string;

  @Column({ name: 'source_platform', type: 'text', nullable: true })
  sourcePlatform!: string | null;

  @Column({ name: 'external_id', type: 'text', nullable: true })
  externalId!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 4, nullable: true })
  score!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metrics!: TopicMetrics | null;

  @Column({ name: 'discovered_at', type: 'timestamptz' })
  discoveredAt!: Date;

  @Column({ name: 'ignored_at', type: 'timestamptz', nullable: true })
  ignoredAt!: Date | null;
}
