'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { AuthGate } from '@/components/auth-gate';

function NewProjectFromTopic() {
  const searchParams = useSearchParams();
  const topicId = searchParams.get('topicId');
  const title = searchParams.get('title')?.trim() || 'New Short';

  return (
    <div className="mx-auto max-w-lg">
      <Link
        href="/discover"
        className="text-[0.8125rem] font-medium text-tide-deep hover:underline"
      >
        ← Discover topics
      </Link>
      <h1 className="mt-4 text-[2rem] leading-tight">Start from topic</h1>
      <div className="mt-6 rounded-lg border border-mist bg-paper-raised p-6">
        <p className="text-[0.875rem] text-ink-muted">Draft title</p>
        <p className="mt-1 text-[1.125rem]">{title}</p>
        {topicId ? (
          <p className="mt-4 font-mono text-[0.75rem] text-ink-muted">Topic {topicId}</p>
        ) : null}
        <p className="mt-6 text-[0.9375rem] text-ink-muted">
          The full project editor and <code className="text-[0.8125rem]">POST /projects</code> API
          ship in Week 3. This link preserves your topic choice so you can attach script, footage,
          and render next.
        </p>
        <Link
          href="/projects"
          className="mt-6 inline-block rounded-md border border-mist px-4 py-2 text-[0.875rem] font-medium hover:border-tide/40"
        >
          View projects (coming soon)
        </Link>
      </div>
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <AuthGate>
      {() => (
        <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>
          <NewProjectFromTopic />
        </Suspense>
      )}
    </AuthGate>
  );
}
