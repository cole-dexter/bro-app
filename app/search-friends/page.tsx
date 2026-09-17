import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SearchFriendsForm from './search-friends-form';
import AppNav from '../components/app-nav';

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

      <div className="mx-auto max-w-3xl px-5 py-10">
        <div className="mb-8 fade-up">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent-strong)]">
            Friends
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            Find people to Bro
          </h1>
          <p className="mt-2 text-[var(--ink-soft)]">
            Search by username or email, then send a friend request.
          </p>
        </div>

        <SearchFriendsForm currentUserId={userInfo.id} />
      </div>
    </div>
  );
}
