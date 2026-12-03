'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ProfileImage from './profile-image';
import SignOutButton from '../protected/signout-button';
import BrandLogo from './brand-logo';
import ThemeToggle from './theme-toggle';
import SoundToggle from './sound-toggle';
import GlassSurface from './glass-surface';

export type WorkspaceTab = 'home' | 'send-bro' | 'bro-book' | 'profile';

interface AppNavProps {
  username?: string;
  email?: string;
  profileImageUrl?: string | null;
  showUser?: boolean;
  activeTab?: WorkspaceTab;
  onSelectTab?: (tab: WorkspaceTab) => void;
}

const desktopLinks: { tab: WorkspaceTab; href: string; label: string }[] = [
  { tab: 'home', href: '/protected', label: 'Home' },
  { tab: 'send-bro', href: '/protected?tab=send-bro', label: 'Send Bro' },
  { tab: 'bro-book', href: '/protected?tab=bro-book', label: 'Bro Book' },
];

export default function AppNav({
  username,
  email,
  profileImageUrl,
  showUser = true,
  activeTab,
  onSelectTab,
}: AppNavProps) {
  const pathname = usePathname();
  const label = username || email || 'you';

  const isTabActive = (tab: WorkspaceTab) => {
    if (activeTab) return activeTab === tab;
    if (tab === 'home') return pathname === '/protected';
    if (tab === 'send-bro') return pathname === '/send-bro';
    if (tab === 'bro-book') return pathname === '/search-friends';
    if (tab === 'profile') return pathname === '/profile';
    return false;
  };

  const renderNavTrigger = (
    tab: WorkspaceTab,
    href: string,
    className: string,
    children: React.ReactNode
  ) => {
    if (onSelectTab) {
      return (
        <button
          key={tab}
          type="button"
          onClick={() => onSelectTab(tab)}
          className={className}
          aria-current={isTabActive(tab) ? 'page' : undefined}
        >
          {children}
        </button>
      );
    }
    return (
      <Link
        key={tab}
        href={href}
        className={className}
        aria-current={isTabActive(tab) ? 'page' : undefined}
      >
        {children}
      </Link>
    );
  };

  return (
    <>
      {/* Floating Liquid Glass Top Bar */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto max-w-5xl">
          <GlassSurface
            variant="bar"
            contentClassName="flex items-center justify-between gap-4 px-4 py-2.5 sm:px-5"
          >
            <div className="flex items-center gap-5">
              {onSelectTab ? (
                <button
                  type="button"
                  onClick={() => onSelectTab('home')}
                  className="flex items-center gap-2"
                  aria-label="Go to Home"
                >
                  <BrandLogo className="h-8 w-auto" width={92} height={30} priority />
                </button>
              ) : (
                <Link href="/protected" className="flex items-center gap-2">
                  <BrandLogo className="h-8 w-auto" width={92} height={30} priority />
                </Link>
              )}

              <nav className="hidden items-center gap-1 sm:flex" aria-label="Primary">
                {desktopLinks.map((link) => {
                  const active = isTabActive(link.tab);
                  return renderNavTrigger(
                    link.tab,
                    link.href,
                    `rounded-xl px-3.5 py-2 text-sm font-semibold transition-all ${
                      active
                        ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] shadow-sm'
                        : 'text-[var(--ink-soft)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]'
                    }`,
                    link.label
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <SoundToggle />
              <ThemeToggle />
              {showUser && (
                <>
                  {renderNavTrigger(
                    'profile',
                    '/protected?tab=profile',
                    `hidden items-center gap-2 rounded-xl px-2 py-1 transition-colors sm:flex ${
                      isTabActive('profile')
                        ? 'bg-[var(--accent-soft)]'
                        : 'hover:bg-[var(--paper-subtle)]'
                    }`,
                    <>
                      <ProfileImage
                        src={profileImageUrl}
                        alt={label}
                        size="sm"
                        fallbackText={label}
                      />
                      <span className="hidden text-sm font-semibold text-[var(--ink)] md:inline">
                        @{label}
                      </span>
                    </>
                  )}
                  <SignOutButton />
                </>
              )}
            </div>
          </GlassSurface>
        </div>
      </header>

      {/* Floating Liquid Glass Mobile Bottom Dock */}
      <nav
        aria-label="Mobile navigation"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        className="fixed bottom-0 left-0 right-0 z-40 px-3 sm:hidden"
      >
        <div className="mx-auto max-w-md">
          <GlassSurface
            variant="bar"
            radius={28}
            contentClassName="grid grid-cols-4 gap-1 p-1.5"
          >
            {renderNavTrigger(
              'home',
              '/protected',
              `flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-all active:scale-95 ${
                isTabActive('home')
                  ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                  : 'text-[var(--ink-soft)]'
              }`,
              <>
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isTabActive('home') ? '2.4' : '2'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M3 10.5L12 3l9 7.5" />
                  <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                </svg>
                <span>Home</span>
              </>
            )}

            {renderNavTrigger(
              'send-bro',
              '/protected?tab=send-bro',
              `flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-all active:scale-95 ${
                isTabActive('send-bro')
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                  : 'text-[var(--ink-soft)]'
              }`,
              <>
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isTabActive('send-bro') ? '2.4' : '2'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>Send Bro</span>
              </>
            )}

            {renderNavTrigger(
              'bro-book',
              '/protected?tab=bro-book',
              `flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-all active:scale-95 ${
                isTabActive('bro-book')
                  ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                  : 'text-[var(--ink-soft)]'
              }`,
              <>
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isTabActive('bro-book') ? '2.4' : '2'}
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
              </>
            )}

            {renderNavTrigger(
              'profile',
              '/protected?tab=profile',
              `flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition-all active:scale-95 ${
                isTabActive('profile')
                  ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                  : 'text-[var(--ink-soft)]'
              }`,
              <>
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isTabActive('profile') ? '2.4' : '2'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c1.6-3.4 4.4-5 8-5s6.4 1.6 8 5" />
                </svg>
                <span>Profile</span>
              </>
            )}
          </GlassSurface>
        </div>
      </nav>
    </>
  );
}
