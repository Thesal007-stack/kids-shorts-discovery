'use client';

import Link from 'next/link';
import { use } from 'react';
import { AuthGate } from '@/components/auth-gate';
import { DiscoveryRunStatus } from '@/components/discover/discovery-run-status';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function DiscoveryRunPage({ params }: PageProps) {
  const { id } = use(params);

  return (
    <AuthGate>
      {() => (
        <div className="mx-auto max-w-2xl">
          <Link
            href="/discover"
            className="text-[0.8125rem] font-medium text-tide-deep hover:underline"
          >
            ← Discover topics
          </Link>
          <h1 className="mt-4 text-[2rem] leading-tight">Run status</h1>
          <p className="mt-2 text-ink-muted">Job id {id}</p>
          <div className="mt-8">
            <DiscoveryRunStatus runId={id} />
          </div>
        </div>
      )}
    </AuthGate>
  );
}
