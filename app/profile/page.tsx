import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ProfileForm from './profile-form';
import AppNav from '../components/app-nav';

export const metadata = {
  title: 'Profile',
};

export default async function ProfilePage() {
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

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-24 pt-7 sm:px-6 sm:pb-12 sm:pt-10">
        <div className="mb-6 sm:mb-8 fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
            Profile
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            Your profile
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)] sm:text-base">
            Update how friends see you on Bro.
          </p>
        </div>

        <ProfileForm currentUserId={userInfo.id} />
      </main>
    </div>
  );
}
