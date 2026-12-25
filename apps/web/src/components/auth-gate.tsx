'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { ApiClientError } from '@/lib/api-client';
import { fetchMe, type AuthUser } from '@/lib/auth-api';

type AuthGateProps = {
  children: (user: AuthUser) => ReactNode;
};

export function AuthGate({ children }: AuthGateProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await fetchMe();
        if (!cancelled) {
          setUser(me);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }
        if (err instanceof ApiClientError && err.status === 401) {
          const next = encodeURIComponent(pathname);
          router.replace(`/login?next=${next}`);
          return;
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (checking) {
    return (
      <p className="text-[0.9375rem] text-ink-muted" aria-live="polite">
        Checking session…
      </p>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children(user)}</>;
}
