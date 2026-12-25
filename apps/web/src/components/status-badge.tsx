import type { JobStatus } from '@kid-shorts/shared';

const JOB_STYLES: Record<JobStatus, string> = {
  queued: 'bg-reel text-ink-muted',
  active: 'bg-tide/15 text-tide-deep',
  completed: 'bg-kelp/12 text-kelp',
  failed: 'bg-ember/12 text-ember',
};

const JOB_LABELS: Record<JobStatus, string> = {
  queued: 'Queued',
  active: 'Running',
  completed: 'Completed',
  failed: 'Failed',
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <span
      className={`inline-flex rounded-md px-2 py-0.5 text-[0.75rem] font-medium ${JOB_STYLES[status]}`}
    >
      {JOB_LABELS[status]}
    </span>
  );
}

export function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) {
    return <span className="text-[0.8125rem] text-ink-muted">—</span>;
  }
  return (
    <span className="inline-flex rounded-md bg-tide/10 px-2 py-0.5 font-medium tabular-nums text-tide-deep text-[0.8125rem]">
      {score.toFixed(1)}
    </span>
  );
}
