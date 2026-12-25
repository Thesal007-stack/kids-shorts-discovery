import Link from 'next/link';
import { HeaderUser } from './header-user';
import { SidebarNav } from './sidebar-nav';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-[15.5rem] shrink-0 flex-col border-r border-mist bg-paper-raised">
        <div className="border-b border-mist px-5 py-6">
          <Link href="/" className="block">
            <span className="font-display text-[1.35rem] leading-tight text-ink">Kids Shorts</span>
            <span className="mt-1 block text-[0.8125rem] text-ink-muted">Studio for editors</span>
          </Link>
        </div>
        <SidebarNav />
        <div className="mt-auto border-t border-mist px-5 py-4 text-[0.8125rem] text-ink-muted">
          Ages 3–6 · English pilot
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-mist bg-paper-raised/80 px-8 py-4 backdrop-blur-sm">
          <p className="text-[0.8125rem] text-ink-muted">
            Licensed footage only · human review before publish
          </p>
          <HeaderUser />
        </header>
        <main className="flex-1 px-8 py-10">{children}</main>
      </div>
    </div>
  );
}
