'use client';

import type { TopicDto } from '@kid-shorts/shared';
import Link from 'next/link';
import { useState } from 'react';
import { ApiClientError } from '@/lib/api-client';
import { ignoreTopic } from '@/lib/discover-api';
import { ConfirmDialog } from '../confirm-dialog';
import { ScoreBadge } from '../status-badge';

type TopicListProps = {
  topics: TopicDto[];
  onIgnored: () => void;
};

export function TopicList({ topics, onIgnored }: TopicListProps) {
  const [ignoreTarget, setIgnoreTarget] = useState<TopicDto | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmIgnore() {
    if (!ignoreTarget) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await ignoreTopic(ignoreTarget.id);
      setIgnoreTarget(null);
      onIgnored();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not ignore topic');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <ul className="divide-y divide-mist rounded-lg border border-mist bg-paper-raised">
        {topics.map((topic) => (
          <li
            key={topic.id}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1">
              <a
                href={topic.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-tide-deep hover:underline text-[0.9375rem]"
              >
                {topic.title ?? 'Untitled signal'}
              </a>
              <p className="mt-1 text-[0.8125rem] text-ink-muted">
                {topic.region} · {topic.language}
                {topic.category ? ` · ${topic.category}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ScoreBadge score={topic.score} />
              <Link
                href={`/projects/new?topicId=${topic.id}&title=${encodeURIComponent(topic.title ?? '')}`}
                className="rounded-md border border-mist px-3 py-1.5 text-[0.8125rem] font-medium hover:border-tide/40 hover:text-tide-deep"
              >
                Create project
              </Link>
              <button
                type="button"
                className="rounded-md px-3 py-1.5 text-[0.8125rem] font-medium text-ink-muted hover:bg-reel hover:text-ember"
                onClick={() => setIgnoreTarget(topic)}
              >
                Ignore
              </button>
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={Boolean(ignoreTarget)}
        title="Ignore this topic?"
        description="Hidden topics stay in the registry but won’t appear in the default feed. You can still find them with “include ignored” if needed later."
        confirmLabel="Ignore"
        destructive
        busy={busy}
        onConfirm={() => void confirmIgnore()}
        onCancel={() => {
          if (!busy) {
            setIgnoreTarget(null);
            setError(null);
          }
        }}
      />
      {error ? <p className="mt-2 text-[0.8125rem] text-ember">{error}</p> : null}
    </>
  );
}
