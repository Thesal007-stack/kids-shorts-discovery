'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { ErrorAlert } from '@/components/error-alert';
import { ApiClientError } from '@/lib/api-client';
import { login } from '@/lib/auth-api';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') ?? '/discover';
  const [email, setEmail] = useState('editor@kid-shorts.local');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      router.replace(next);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.status === 401
            ? 'Invalid email or password'
            : err.message
          : 'Sign-in failed',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-[1.75rem]">Sign in</h1>
      <p className="mt-2 text-[0.875rem] text-ink-muted">
        Use your studio account. After seeding, try{' '}
        <code className="rounded bg-reel px-1 text-[0.8125rem]">editor@kid-shorts.local</code> with
        the dev password from the README.
      </p>
      <form className="mt-8 space-y-4" onSubmit={(e) => void handleSubmit(e)}>
        <label className="block">
          <span className="text-[0.875rem] font-medium">Email</span>
          <input
            type="email"
            autoComplete="username"
            required
            className="mt-1 w-full rounded-md border border-mist bg-paper-raised px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-[0.875rem] font-medium">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            className="mt-1 w-full rounded-md border border-mist bg-paper-raised px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error ? <ErrorAlert message={error} /> : null}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-tide py-2.5 text-[0.875rem] font-medium text-white hover:bg-tide-deep disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>
      <LoginForm />
    </Suspense>
  );
}
