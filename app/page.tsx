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
    <div className="app-shell">
      <nav className="flex items-center justify-between px-6 py-5">
        <Image
          src="/logo/logo_black_small.png"
          alt="Bro"
          width={120}
          height={40}
          className="h-10 w-auto"
          priority
        />
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost font-medium">
            Log in
          </Link>
          <Link href="/register" className="btn-primary shadow-lg">
            Sign up
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 text-center sm:pt-20">
        <h1 className="fade-up text-5xl font-semibold leading-[1.05] tracking-tight text-[var(--ink)] sm:text-6xl md:text-7xl">
          Just say{' '}
          <span className="bro-pulse inline-block text-[var(--accent)]">Bro</span>
        </h1>

        <p className="fade-up-delay mx-auto mt-6 max-w-2xl text-xl leading-relaxed text-[var(--ink-soft)] sm:text-2xl">
          The simplest social media platform. One word, infinite connections.
          Press a button, send a &quot;Bro&quot;, stay connected.
        </p>

        <div className="fade-up-delay mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/register"
            className="btn-primary w-full px-12 py-4 text-lg shadow-xl sm:w-auto"
          >
            Get started free
          </Link>
          <Link
            href="/login"
            className="w-full rounded-2xl border-2 border-[var(--mist)] px-12 py-4 text-lg font-semibold text-[var(--ink-soft)] transition-all hover:border-[var(--ink-soft)] hover:text-[var(--ink)] sm:w-auto"
          >
            Already have an account?
          </Link>
        </div>

        {/* Connection preview */}
        <div className="surface fade-up-delay mx-auto mt-16 max-w-3xl rounded-[1.75rem] p-8 sm:p-10">
          <div className="mb-6 flex items-center justify-center gap-5 sm:gap-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--ink)] text-lg font-semibold text-white shadow-lg sm:h-20 sm:w-20 sm:text-xl">
              You
            </div>
            <div className="relative flex items-center">
              <span className="h-px w-10 bg-[var(--mist)] sm:w-14" />
              <span className="mx-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-sm font-semibold text-[var(--accent-strong)] bro-pulse">
                Bro
              </span>
              <span className="h-px w-10 bg-[var(--mist)] sm:w-14" />
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)] text-lg font-semibold text-white shadow-lg sm:h-20 sm:w-20 sm:text-xl">
              Bro
            </div>
          </div>
          <p className="text-lg text-[var(--ink-soft)]">
            Connect with friends · Send &quot;Bro&quot; instantly · Stay in touch effortlessly
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-2xl font-bold text-[var(--accent-strong)] shadow-sm">
              1
            </div>
            <h3 className="mb-2 text-xl font-semibold text-[var(--ink)]">Lightning fast</h3>
            <p className="text-[var(--ink-soft)]">
              One tap, instant connection. No typing, no waiting.
            </p>
          </div>

          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-2xl font-bold text-[var(--accent-strong)] shadow-sm">
              2
            </div>
            <h3 className="mb-2 text-xl font-semibold text-[var(--ink)]">Private &amp; secure</h3>
            <p className="text-[var(--ink-soft)]">
              Your connections are private and secure by default.
            </p>
          </div>

          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-2xl font-bold text-[var(--accent-strong)] shadow-sm">
              3
            </div>
            <h3 className="mb-2 text-xl font-semibold text-[var(--ink)]">Simple communication</h3>
            <p className="text-[var(--ink-soft)]">
              Sometimes &quot;Bro&quot; says it all. No need for long messages.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--mist)]/70 bg-white/70 py-8 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-[var(--ink-soft)]">
            © {new Date().getFullYear()} Bro. The simplest way to stay connected with friends.
          </p>
        </div>
      </footer>
    </div>
  );
}
