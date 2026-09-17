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
    <nav className="sticky top-0 z-40 border-b border-[var(--mist)]/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
        <div className="flex items-center gap-6">
          <Link href="/protected" className="flex items-center gap-2">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro"
              width={88}
              height={28}
              className="h-7 w-auto"
              priority
            />
          </Link>
          <div className="hidden items-center gap-1 sm:flex">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)]'
                      : 'text-[var(--ink-soft)] hover:bg-[var(--mist)]/50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {showUser && (
          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-xl px-2 py-1 transition-colors hover:bg-[var(--mist)]/40"
            >
              <ProfileImage
                src={profileImageUrl}
                alt={label}
                size="sm"
                fallbackText={label}
              />
              <span className="hidden text-sm font-medium text-[var(--ink-soft)] md:inline">
                {label}
              </span>
            </Link>
            <SignOutButton />
          </div>
        )}
      </div>

      <div className="flex gap-1 overflow-x-auto border-t border-[var(--mist)]/50 px-4 py-2 sm:hidden">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium ${
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-strong)]'
                  : 'text-[var(--ink-soft)]'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
