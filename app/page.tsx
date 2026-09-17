import Link from 'next/link';
import Image from 'next/image';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function Page() {
  const cookieStore = cookies();
  const authSession = cookieStore.get('auth-session');
  const userInfo = cookieStore.get('user-info');

  if (authSession && userInfo) {
    redirect('/protected');
  }

  return (
    <div className="app-shell relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(rgba(18,20,26,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(18,20,26,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse at center, black 35%, transparent 80%)',
        }}
      />

      <nav className="relative z-10 flex items-center justify-between px-6 py-5">
        <Image
          src="/logo/logo_black_small.png"
          alt="Bro"
          width={140}
          height={44}
          className="h-10 w-auto fade-up"
          priority
        />
        <div className="flex items-center gap-2 fade-up">
          <Link href="/login" className="btn-ghost">
            Log in
          </Link>
          <Link href="/register" className="btn-primary">
            Sign up
          </Link>
        </div>
      </nav>

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-5.5rem)] max-w-5xl flex-col items-center justify-center px-6 pb-16 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.28em] text-[var(--accent-strong)] fade-up">
          Bro
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] sm:text-7xl fade-up">
          Just say{' '}
          <span className="bro-pulse inline-block text-[var(--accent)]">Bro</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-[var(--ink-soft)] fade-up-delay">
          One tap keeps the friendship alive. No feeds to manage. No essays to write.
        </p>
        <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row fade-up-delay">
          <Link href="/register" className="btn-accent w-full px-10 py-4 text-lg sm:w-auto">
            Start sending Bros
          </Link>
          <Link href="/login" className="btn-ghost w-full sm:w-auto">
            I already have an account
          </Link>
        </div>
      </main>
    </div>
  );
}
