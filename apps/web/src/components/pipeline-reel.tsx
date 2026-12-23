import { ProjectStatus } from '@kid-shorts/shared';

const stages = [
  { key: ProjectStatus.Draft, label: 'Draft', count: 0 },
  { key: ProjectStatus.InReview, label: 'In review', count: 0 },
  { key: ProjectStatus.Approved, label: 'Approved', count: 0 },
  { key: ProjectStatus.Published, label: 'Published', count: 0 },
] as const;

export function PipelineReel() {
  return (
    <ol className="flex flex-wrap gap-2" aria-label="Project pipeline">
      {stages.map((stage, index) => (
        <li key={stage.key} className="flex items-center gap-2">
          <StageSegment
            label={stage.label}
            count={stage.count}
            isLast={index === stages.length - 1}
          />
        </li>
      ))}
    </ol>
  );
}

function StageSegment({ label, count, isLast }: { label: string; count: number; isLast: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <p className="flex min-w-[7.5rem] flex-col gap-1 rounded-md border border-mist bg-paper-raised px-4 py-3">
        <span className="font-display text-2xl leading-none text-ink">{count}</span>
        <span className="text-[0.8125rem] text-ink-muted">{label}</span>
      </p>
      {!isLast ? <span className="h-px w-4 bg-mist" aria-hidden /> : null}
    </div>
  );
}
