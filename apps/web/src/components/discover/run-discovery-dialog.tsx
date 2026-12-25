'use client';

import { DISCOVERY_REGIONS } from '@kid-shorts/shared';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
import { ApiClientError } from '@/lib/api-client';
import { runDiscovery } from '@/lib/discover-api';
import { ErrorAlert } from '../error-alert';

type RunDiscoveryDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function RunDiscoveryDialog({ open, onClose }: RunDiscoveryDialogProps) {
  const router = useRouter();
  const titleId = useId();
  const [regions, setRegions] = useState<string[]>(['US', 'GB']);
  const [language, setLanguage] = useState('en');
  const [category, setCategory] = useState('animals');
  const [maxResults, setMaxResults] = useState(25);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return null;
  }

  function toggleRegion(code: string) {
    setRegions((prev) =>
      prev.includes(code) ? prev.filter((r) => r !== code) : [...prev, code],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (regions.length === 0) {
      setError('Pick at least one region.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await runDiscovery({
        regions,
        language,
        category,
        maxResults,
      });
      onClose();
      router.push(`/discover/runs/${result.discoveryRunId}`);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Could not start discovery';
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-mist bg-paper-raised p-6 shadow-lg"
      >
        <h2 id={titleId} className="text-[1.25rem]">
          Run YouTube discovery
        </h2>
        <p className="mt-2 text-[0.875rem] text-ink-muted">
          Uses your YouTube Data API quota to collect topic signals — not videos for reuse.
        </p>

        <form className="mt-6 space-y-5" onSubmit={(e) => void handleSubmit(e)}>
          <fieldset>
            <legend className="text-[0.875rem] font-medium text-ink">Regions</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {DISCOVERY_REGIONS.map((code) => {
                const on = regions.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={on}
                    className={[
                      'rounded-md border px-3 py-1.5 text-[0.8125rem] font-medium transition-colors',
                      on
                        ? 'border-tide bg-tide/10 text-tide-deep'
                        : 'border-mist text-ink-muted hover:border-tide/40',
                    ].join(' ')}
                    onClick={() => toggleRegion(code)}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="block">
            <span className="text-[0.875rem] font-medium text-ink">Language</span>
            <input
              className="mt-1 w-full rounded-md border border-mist bg-paper px-3 py-2 text-[0.875rem]"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              required
            />
          </label>

          <label className="block">
            <span className="text-[0.875rem] font-medium text-ink">Category</span>
            <input
              className="mt-1 w-full rounded-md border border-mist bg-paper px-3 py-2 text-[0.875rem]"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="animals"
            />
          </label>

          <label className="block">
            <span className="text-[0.875rem] font-medium text-ink">Max results per region</span>
            <input
              type="number"
              min={1}
              max={50}
              className="mt-1 w-full rounded-md border border-mist bg-paper px-3 py-2 text-[0.875rem]"
              value={maxResults}
              onChange={(e) => setMaxResults(Number(e.target.value))}
            />
          </label>

          {error ? (
            <div className="mt-2">
              <ErrorAlert message={error} />
            </div>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="rounded-md border border-mist px-4 py-2 text-[0.875rem] font-medium"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-tide px-4 py-2 text-[0.875rem] font-medium text-white hover:bg-tide-deep disabled:opacity-60"
              disabled={busy}
            >
              {busy ? 'Queueing…' : 'Start discovery'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}