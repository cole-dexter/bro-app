import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ProfileForm from './profile-form';
import AppNav from '../components/app-nav';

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

      <div className="mx-auto max-w-2xl px-5 py-10">
        <div className="mb-8 fade-up">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent-strong)]">
            Profile
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            Your profile
          </h1>
          <p className="mt-2 text-[var(--ink-soft)]">
            Update how friends see you on Bro.
          </p>
        </div>

        <div className="surface rounded-[1.5rem] p-6 sm:p-8 fade-up-delay">
          <ProfileForm currentUserId={userInfo.id} />
        </div>
      </div>
    </div>
  );
}
