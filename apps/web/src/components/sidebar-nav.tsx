'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconCompass,
  IconFilm,
  IconFolderOpen,
  IconLayoutDashboard,
  IconSettings,
  IconShieldCheck,
  IconUpload,
} from './icons';

const links = [
  { href: '/', label: 'Dashboard', icon: IconLayoutDashboard },
  { href: '/discover', label: 'Discover topics', icon: IconCompass },
  { href: '/assets', label: 'Licensed footage', icon: IconFilm },
  { href: '/projects', label: 'Projects', icon: IconFolderOpen },
  { href: '/review', label: 'Review queue', icon: IconShieldCheck },
  { href: '/uploads', label: 'Uploads', icon: IconUpload },
  { href: '/settings/channels', label: 'Settings', icon: IconSettings },
] as const;

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-0.5 px-3 py-4" aria-label="Main">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={[
              'flex items-center gap-3 rounded-md px-3 py-2.5 text-[0.875rem] transition-colors',
              active
                ? 'bg-reel font-medium text-tide-deep'
                : 'text-ink-muted hover:bg-reel/60 hover:text-ink',
            ].join(' ')}
            aria-current={active ? 'page' : undefined}
          >
            <Icon className="shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
