'use client';

import { JobStatus, type DiscoveryRunDto } from '@kid-shorts/shared';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ApiClientError } from '@/lib/api-client';
import { fetchDiscoveryRun } from '@/lib/discover-api';
import { ErrorAlert } from '../error-alert';
import { JobStatusBadge } from '../status-badge';

const TERMINAL = new Set<JobStatus>([JobStatus.Completed, JobStatus.Failed]);

type DiscoveryRunStatusProps = {
  runId: string;
};

export function DiscoveryRunStatus({ runId }: DiscoveryRunStatusProps) {
  const [run, setRun] = useState<DiscoveryRunDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchDiscoveryRun(runId);
      setRun(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not load run status');
      return null;
    }
  }, [runId]);

  useEffect(() => {
    let cancelled = false;

    const tick = async () => {
      const data = await load();
      if (cancelled || !data) {
        return;
      }
      if (TERMINAL.has(data.status)) {
        clearInterval(timer);
      }
    };

    void tick();
    const timer = setInterval(() => void tick(), 2000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [load]);

  if (error && !run) {
    return <ErrorAlert message={error} />;
  }

  if (!run) {
    return <p className="text-ink-muted">Loading run…</p>;
  }

  return (
    <section className="rounded-lg border border-mist bg-paper-raised p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[1.125rem]">Discovery job</h2>
        <JobStatusBadge status={run.status} />
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-[0.75rem] text-ink-muted">Topics created</dt>
          <dd className="text-[1.25rem] font-medium tabular-nums">{run.topicsCreated}</dd>
        </div>
        <div>
          <dt className="text-[0.75rem] text-ink-muted">Regions</dt>
          <dd className="text-[0.9375rem]">{run.parameters.regions.join(', ')}</dd>
        </div>
        <div>
          <dt className="text-[0.75rem] text-ink-muted">Started</dt>
          <dd className="text-[0.875rem]">{new Date(run.startedAt).toLocaleString()}</dd>
        </div>
        {run.completedAt ? (
          <div>
            <dt className="text-[0.75rem] text-ink-muted">Finished</dt>
            <dd className="text-[0.875rem]">{new Date(run.completedAt).toLocaleString()}</dd>
          </div>
        ) : null}
      </dl>

      {run.parameters.warnings?.length ? (
        <div className="mt-4 rounded-md border border-dusk/30 bg-[#faf6ec] px-4 py-3 text-[0.8125rem]">
          <p className="font-medium text-dusk">Some regions reported warnings</p>
          <ul className="mt-1 list-inside list-disc text-ink-muted">
            {run.parameters.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {run.errorMessage ? (
        <div className="mt-4">
          <ErrorAlert message={run.errorMessage} />
        </div>
      ) : null}

      {TERMINAL.has(run.status) ? (
        <div className="mt-6 flex gap-3">
          <Link
            href="/discover"
            className="rounded-md bg-tide px-4 py-2 text-[0.875rem] font-medium text-white hover:bg-tide-deep"
          >
            Back to topics
          </Link>
        </div>
      ) : (
        <p className="mt-4 text-[0.8125rem] text-ink-muted" aria-live="polite">
          Refreshing every 2 seconds while the job runs…
        </p>
      )}
    </section>
  );
}
