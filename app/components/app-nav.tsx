'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import ProfileImage from './profile-image';
import SignOutButton from '../protected/signout-button';

interface AppNavProps {
  username?: string;
  email?: string;
  profileImageUrl?: string | null;
  showUser?: boolean;
}

const links = [
  { href: '/protected', label: 'Home' },
  { href: '/send-bro', label: 'Send Bro' },
  { href: '/search-friends', label: 'Friends' },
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
    <header className="sticky top-0 z-40 border-b border-[var(--mist)] bg-[var(--paper)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
        <div className="flex items-center gap-6">
          <Link href="/protected" className="flex items-center gap-2">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro"
              width={92}
              height={30}
              className="h-8 w-auto"
              priority
            />
          </Link>

          <nav className="hidden items-center gap-1 sm:flex" aria-label="Primary">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--ink)] text-white'
                      : 'text-[var(--ink-soft)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {showUser && (
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/profile"
              className={`flex items-center gap-2 rounded-xl px-2 py-1 transition-colors ${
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
          </div>
        )}
      </div>

      <nav
        className="flex gap-1.5 overflow-x-auto border-t border-[var(--mist)]/70 px-4 py-2 sm:hidden"
        aria-label="Mobile"
      >
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-center text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[var(--ink)] text-white'
                  : 'text-[var(--ink-soft)] hover:bg-[var(--paper-subtle)]'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
