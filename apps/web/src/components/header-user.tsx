'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiClientError } from '@/lib/api-client';
import { fetchMe, logout, type AuthUser } from '@/lib/auth-api';

export function HeaderUser() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch((err: unknown) => {
        if (!(err instanceof ApiClientError && err.status === 401)) {
          console.error(err);
        }
      });
  }, []);

  if (!user) {
    return (
      <Link href="/login" className="text-[0.8125rem] font-medium text-tide-deep hover:underline">
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <span className="text-[0.8125rem] text-ink-muted">
        {user.email}{' '}
        <span className="rounded bg-reel px-1.5 py-0.5 text-ink">{user.role}</span>
      </span>
      <button
        type="button"
        className="text-[0.8125rem] font-medium text-tide-deep hover:underline"
        onClick={() => void logout().then(() => window.location.assign('/login'))}
      >
        Log out
      </button>
    </div>
  );
}