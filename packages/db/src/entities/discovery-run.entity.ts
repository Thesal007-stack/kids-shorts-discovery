import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { DiscoveryRunParameters, JobStatus } from '@kid-shorts/shared';

@Entity('discovery_runs')
export class DiscoveryRun {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'jsonb' })
  parameters!: DiscoveryRunParameters;

  @Column({
    type: 'enum',
    enum: ['queued', 'active', 'completed', 'failed'],
    enumName: 'job_status',
  })
  status!: JobStatus;

  @Column({ name: 'topics_created', type: 'int', default: 0 })
  topicsCreated!: number;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage!: string | null;

  @Column({ name: 'started_at', type: 'timestamptz' })
  startedAt!: Date;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt!: Date | null;
}
