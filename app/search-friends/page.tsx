import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SearchFriendsForm from './search-friends-form';
import AppNav from '../components/app-nav';

export const metadata = {
  title: 'Bro Book',
};

export default async function SearchFriendsPage() {
  const cookieStore = cookies();
  const userInfoCookie = cookieStore.get('user-info');

  if (!userInfoCookie) {
    redirect('/login');
  }

  let userInfo;
  try {
    userInfo = JSON.parse(userInfoCookie.value);
  } catch {
    redirect('/login');
  }

  return (
    <div className="app-shell">
      <AppNav
        username={userInfo.username}
        email={userInfo.email}
        profileImageUrl={userInfo.profileImageUrl}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-24 pt-7 sm:px-6 sm:pb-12 sm:pt-10">
        <div className="mb-6 sm:mb-8 fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
            Bro Book
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            Find your next Bro
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)] sm:text-base">
            Browse everyone on Bro, filter by name or handle, and connect in one tap.
          </p>
        </div>

        <SearchFriendsForm
          currentUserId={String(userInfo.id)}
          currentUsername={userInfo.username || ''}
        />
      </main>
    </div>
  );
}
