import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SendBroForm from './send-bro-form';
import AppNav from '../components/app-nav';

export const metadata = {
  title: 'Send Bro',
};

export default async function SendBroPage() {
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

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <div className="mb-8 fade-up">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
            Send Bro
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            Tap a friend. That&apos;s it.
          </h1>
          <p className="mt-1.5 text-sm text-[var(--ink-soft)] sm:text-base">
            One button. Instant connection. No message required.
          </p>
        </div>

        <SendBroForm currentUserId={userInfo.id} />
      </main>
    </div>
  );
}
