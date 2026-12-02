import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUserById } from 'app/db';
import ActivityFeed from './activity-feed';
import AppNav from '../components/app-nav';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Home',
};

export default async function ProtectedPage() {
  const cookieStore = cookies();
  const userInfoCookie = cookieStore.get('user-info');

  if (!userInfoCookie) {
    redirect('/login');
  }

  let cookieUser: {
    id: number | string;
    username?: string;
    email?: string;
    profileImageUrl?: string | null;
  };
  try {
    cookieUser = JSON.parse(userInfoCookie.value);
  } catch {
    redirect('/login');
  }

  let displayName = '';
  let username = cookieUser.username || '';
  let email = cookieUser.email || '';
  let profileImageUrl: string | null = cookieUser.profileImageUrl || null;

  try {
    const users = await getUserById(Number(cookieUser.id));
    if (users.length > 0) {
      displayName = users[0].displayName || '';
      username = users[0].username || username;
      email = users[0].email || email;
      profileImageUrl = users[0].profileImageUrl || null;
    }
  } catch (error) {
    console.error('Error loading user profile on Home:', error);
  }

  const displayLabel = displayName || username || 'friend';

  return (
    <div className="app-shell">
      <AppNav
        username={username}
        email={email}
        profileImageUrl={profileImageUrl}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-24 pt-7 sm:px-6 sm:pb-12 sm:pt-10">
        <section className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between fade-up">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
              Home
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
              Hey, {displayLabel}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)] sm:text-base">
              Tap to Bro back, accept requests, and stay effortlessly in touch.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
            <Link
              href="/send-bro"
              className="btn-accent min-h-[44px] px-5 py-2.5 text-sm sm:px-6 sm:py-3 sm:text-base"
            >
              Send a Bro
            </Link>
            <Link
              href="/search-friends"
              className="btn-secondary min-h-[44px] px-4 py-2.5 text-sm sm:px-5 sm:py-3 sm:text-base"
            >
              Find friends
            </Link>
          </div>
        </section>

        <section className="surface rounded-[1.5rem] p-4 sm:p-7 fade-up-delay">
          <ActivityFeed currentUserId={String(cookieUser.id)} />
        </section>
      </main>
    </div>
  );
}
