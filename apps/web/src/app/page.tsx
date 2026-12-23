import Link from 'next/link';
import { PipelineReel } from '@/components/pipeline-reel';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[2.125rem] leading-[1.2] sm:text-[2.5rem]">
        Turn animal topics into Shorts your reviewers can trust
      </h1>
      <p className="mt-4 max-w-[38rem] text-ink-muted">
        Discover what families are watching, attach Pexels or Pixabay clips with verified rights,
        render a vertical draft, and publish only after someone approves it.
      </p>

      <div className="mt-10">
        <p className="mb-3 text-[0.875rem] text-ink-muted">Where projects sit today</p>
        <PipelineReel />
      </div>

      <section className="mt-12 border-t border-mist pt-10">
        <h2 className="text-[1.25rem]">Pilot goal</h2>
        <p className="mt-2 max-w-[36rem] text-ink-muted">
          Publish ten approved Shorts with cleared licenses and zero uploads skipping review. You
          have <strong className="font-medium text-ink">0 of 10</strong> finished.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/discover"
            className="rounded-md bg-tide px-5 py-2.5 text-[0.875rem] font-medium text-white transition-colors hover:bg-tide-deep"
          >
            Run discovery
          </Link>
          <Link
            href="/projects/new"
            className="rounded-md border border-mist bg-paper-raised px-5 py-2.5 text-[0.875rem] font-medium text-ink transition-colors hover:border-tide/40 hover:text-tide-deep"
          >
            Start a project
          </Link>
        </div>
      </section>

      <section className="mt-12 rounded-lg border border-dusk/30 bg-[#faf6ec] px-5 py-4">
        <h2 className="text-[1rem] text-dusk">When discovery is empty</h2>
        <p className="mt-1 max-w-[32rem] text-[0.875rem] text-ink-muted">
          Pick a region and language, then queue a discovery job. Topics land here ranked by signal,
          not as downloadable videos.
        </p>
      </section>
    </div>
  );
}
