'use client';

import { DISCOVERY_REGIONS } from '@kid-shorts/shared';
import type { TopicDto } from '@kid-shorts/shared';
import { useCallback, useEffect, useState } from 'react';
import { AuthGate } from '@/components/auth-gate';
import { RunDiscoveryDialog } from '@/components/discover/run-discovery-dialog';
import { TopicList } from '@/components/discover/topic-list';
import { EmptyState } from '@/components/empty-state';
import { ErrorAlert } from '@/components/error-alert';
import { ApiClientError } from '@/lib/api-client';
import { fetchTopics, type TopicListParams } from '@/lib/discover-api';

const defaultFilters: TopicListParams = {
  sort: 'score',
  order: 'desc',
  limit: 20,
  page: 1,
};

export default function DiscoverPage() {
  return <AuthGate>{() => <DiscoverContent />}</AuthGate>;
}

function DiscoverContent() {
  const [filters, setFilters] = useState<TopicListParams>(defaultFilters);
  const [topics, setTopics] = useState<TopicDto[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadTopics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchTopics(filters);
      setTopics(res.data);
      setTotal(res.meta.total);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not load topics');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void loadTopics();
  }, [loadTopics]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[2rem] leading-tight">Discover topics</h1>
          <p className="mt-2 max-w-lg text-ink-muted">
            Ranked signals from YouTube — inspiration only, not footage to repost.
          </p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-md bg-tide px-5 py-2.5 text-[0.875rem] font-medium text-white hover:bg-tide-deep"
          onClick={() => setDialogOpen(true)}
        >
          Run discovery
        </button>
      </div>

      <div className="sticky top-0 z-10 mt-8 -mx-2 rounded-lg border border-mist bg-paper/95 px-4 py-4 backdrop-blur-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-[0.8125rem]">
            <span className="font-medium text-ink">Region</span>
            <select
              className="mt-1 w-full rounded-md border border-mist bg-paper-raised px-2 py-2"
              value={filters.region ?? ''}
              onChange={(e) =>
                setFilters((f) => ({ ...f, page: 1, region: e.target.value || undefined }))
              }
            >
              <option value="">All</option>
              {DISCOVERY_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[0.8125rem]">
            <span className="font-medium text-ink">Language</span>
            <input
              className="mt-1 w-full rounded-md border border-mist bg-paper-raised px-2 py-2"
              value={filters.language ?? ''}
              placeholder="en"
              onChange={(e) =>
                setFilters((f) => ({ ...f, page: 1, language: e.target.value || undefined }))
              }
            />
          </label>
          <label className="block text-[0.8125rem]">
            <span className="font-medium text-ink">Category</span>
            <input
              className="mt-1 w-full rounded-md border border-mist bg-paper-raised px-2 py-2"
              value={filters.category ?? ''}
              onChange={(e) =>
                setFilters((f) => ({ ...f, page: 1, category: e.target.value || undefined }))
              }
            />
          </label>
          <label className="block text-[0.8125rem]">
            <span className="font-medium text-ink">Sort</span>
            <select
              className="mt-1 w-full rounded-md border border-mist bg-paper-raised px-2 py-2"
              value={`${filters.sort ?? 'score'}:${filters.order ?? 'desc'}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split(':') as [
                  'score' | 'discovered_at',
                  'asc' | 'desc',
                ];
                setFilters((f) => ({ ...f, page: 1, sort, order }));
              }}
            >
              <option value="score:desc">Score (high first)</option>
              <option value="score:asc">Score (low first)</option>
              <option value="discovered_at:desc">Newest discovered</option>
              <option value="discovered_at:asc">Oldest discovered</option>
            </select>
          </label>
        </div>
        <label className="mt-3 block text-[0.8125rem]">
          <span className="font-medium text-ink">Search title</span>
          <input
            className="mt-1 w-full rounded-md border border-mist bg-paper-raised px-3 py-2"
            value={filters.q ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, page: 1, q: e.target.value || undefined }))}
          />
        </label>
      </div>

      <div className="mt-8">
        {error ? (
          <ErrorAlert message={error} />
        ) : loading ? (
          <p className="text-ink-muted">Loading topics…</p>
        ) : topics.length === 0 ? (
          <EmptyState
            title="No topics yet"
            description="Run discovery to populate ranked topic signals from YouTube."
            action={
              <button
                type="button"
                className="rounded-md bg-tide px-5 py-2.5 text-[0.875rem] font-medium text-white hover:bg-tide-deep"
                onClick={() => setDialogOpen(true)}
              >
                Run discovery
              </button>
            }
          />
        ) : (
          <>
            <p className="mb-3 text-[0.8125rem] text-ink-muted">
              {total} topic{total === 1 ? '' : 's'}
            </p>
            <TopicList topics={topics} onIgnored={() => void loadTopics()} />
            {total > (filters.limit ?? 20) ? (
              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  disabled={(filters.page ?? 1) <= 1}
                  className="rounded-md border border-mist px-3 py-1.5 text-[0.8125rem] disabled:opacity-40"
                  onClick={() =>
                    setFilters((f) => ({ ...f, page: Math.max(1, (f.page ?? 1) - 1) }))
                  }
                >
                  Previous
                </button>
                <span className="px-2 py-1.5 text-[0.8125rem] text-ink-muted">
                  Page {filters.page ?? 1}
                </span>
                <button
                  type="button"
                  disabled={(filters.page ?? 1) * (filters.limit ?? 20) >= total}
                  className="rounded-md border border-mist px-3 py-1.5 text-[0.8125rem] disabled:opacity-40"
                  onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                >
                  Next
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>

      <RunDiscoveryDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}
