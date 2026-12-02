'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ProfileImage from './profile-image';
import SignOutButton from '../protected/signout-button';
import BrandLogo from './brand-logo';
import ThemeToggle from './theme-toggle';

interface AppNavProps {
  username?: string;
  email?: string;
  profileImageUrl?: string | null;
  showUser?: boolean;
}

const desktopLinks = [
  { href: '/protected', label: 'Home' },
  { href: '/send-bro', label: 'Send Bro' },
  { href: '/search-friends', label: 'Bro Book' },
];

export default function AppNav({
  username,
  email,
  profileImageUrl,
  showUser = true,
}: AppNavProps) {
  const pathname = usePathname();
  const label = username || email || 'you';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--mist)] bg-[var(--paper)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/protected" className="flex items-center gap-2">
              <BrandLogo className="h-8 w-auto" width={92} height={30} priority />
            </Link>

            <nav className="hidden items-center gap-1 sm:flex" aria-label="Primary">
              {desktopLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                        : 'text-[var(--ink-soft)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {showUser && (
              <>
                <Link
                  href="/profile"
                  className={`hidden items-center gap-2 rounded-xl px-2 py-1 transition-colors sm:flex ${
                    pathname === '/profile'
                      ? 'bg-[var(--accent-soft)]'
                      : 'hover:bg-[var(--paper-subtle)]'
                  }`}
                >
                  <ProfileImage
                    src={profileImageUrl}
                    alt={label}
                    size="sm"
                    fallbackText={label}
                  />
                  <span className="hidden text-sm font-semibold text-[var(--ink)] md:inline">
                    @{label}
                  </span>
                </Link>
                <SignOutButton />
              </>
            )}
          </div>
        </div>
      </header>

      {/* Fixed native-style bottom tab bar on mobile */}
      <nav
        aria-label="Mobile navigation"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--mist)] bg-[var(--paper-strong)]/95 px-2 pt-2 shadow-[0_-8px_24px_rgba(17,18,21,0.06)] backdrop-blur-md sm:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          <Link
            href="/protected"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              pathname === '/protected'
                ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                : 'text-[var(--ink-soft)]'
            }`}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={pathname === '/protected' ? '2.4' : '2'}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
            </svg>
            <span>Home</span>
          </Link>

          <Link
            href="/send-bro"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              pathname === '/send-bro'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'text-[var(--ink-soft)]'
            }`}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={pathname === '/send-bro' ? '2.4' : '2'}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>Send Bro</span>
          </Link>

          <Link
            href="/search-friends"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              pathname === '/search-friends'
                ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                : 'text-[var(--ink-soft)]'
            }`}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={pathname === '/search-friends' ? '2.4' : '2'}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Bro Book</span>
          </Link>

          <Link
            href="/profile"
            className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors ${
              pathname === '/profile'
                ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                : 'text-[var(--ink-soft)]'
            }`}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={pathname === '/profile' ? '2.4' : '2'}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.6-3.4 4.4-5 8-5s6.4 1.6 8 5" />
            </svg>
            <span>Profile</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
