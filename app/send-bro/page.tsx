import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SendBroForm from './send-bro-form';
import AppNav from '../components/app-nav';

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

      <div className="mx-auto max-w-3xl px-5 py-10">
        <div className="mb-8 fade-up">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent-strong)]">
            Send Bro
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            Tap a friend. That&apos;s it.
          </h1>
          <p className="mt-2 text-[var(--ink-soft)]">
            One button. Instant connection. No message required.
          </p>
        </div>

        <SendBroForm currentUserId={userInfo.id} />
      </div>
    </div>
  );
}
