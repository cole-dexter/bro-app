import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import BroDemo from './components/bro-demo';
import BrandLogo from './components/brand-logo';
import ThemeToggle from './components/theme-toggle';
import SoundToggle from './components/sound-toggle';
import GlassSurface from './components/glass-surface';

export default async function Page() {
  const cookieStore = await cookies();
  const authSession = cookieStore.get('auth-session');
  const userInfo = cookieStore.get('user-info');

  if (authSession && userInfo) {
    redirect('/protected');
  }

  return (
    <div className="app-shell">
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto max-w-5xl">
          <GlassSurface
            variant="bar"
            contentClassName="flex items-center justify-between px-4 py-2.5 sm:px-5"
          >
            <Link href="/" className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-auto sm:h-9" width={108} height={36} priority />
            </Link>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <SoundToggle className="hidden sm:inline-flex" />
              <ThemeToggle />
              <Link
                href="/login"
                className="btn-ghost px-3 py-2 text-xs font-semibold sm:px-4 sm:text-sm"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="btn-primary px-3.5 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
              >
                Sign up
              </Link>
            </div>
          </GlassSurface>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pb-24 sm:pt-20">
          <h1 className="fade-up mx-auto max-w-3xl text-4xl font-bold leading-[1.04] tracking-tight text-[var(--ink)] sm:text-6xl md:text-7xl">
            Say everything in one{' '}
            <span className="relative inline-block">
              <span className="relative z-10">Bro.</span>
              <span
                aria-hidden
                className="absolute bottom-0.5 left-0 right-0 -z-0 h-3 rounded-full bg-[var(--accent)]/65 sm:bottom-2 sm:h-4"
              />
            </span>
          </h1>

          <p className="fade-up-delay mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-soft)] sm:mt-6 sm:text-xl">
            No feeds to scroll. No essays to type. Just add your friends, tap a
            button, and send a &ldquo;Bro&rdquo; to let them know you&apos;re
            thinking of them.
          </p>

          <div className="fade-up-delay mt-8 flex flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row sm:gap-3.5">
            <Link
              href="/register"
              className="btn-primary min-h-[48px] w-full px-9 py-3.5 text-base sm:w-auto"
            >
              Get started free
            </Link>
            <Link
              href="/login"
              className="btn-secondary min-h-[48px] w-full px-8 py-3.5 text-base sm:w-auto"
            >
              I have an account
            </Link>
          </div>

          <div className="fade-up-delay">
            <BroDemo />
          </div>
        </section>

        {/* Pillars */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="mx-auto mb-10 max-w-xl text-center sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
                Why Bro
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[var(--ink)] sm:text-4xl">
                Social media stripped down to the signal.
              </h2>
            </div>

            <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
              <GlassSurface variant="card" contentClassName="p-5 sm:p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--ink)]">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-[var(--ink)]">
                  One tap, zero friction
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                  No keyboard, no drafting, no overthinking. Pick a friend and
                  hit Bro.
                </p>
              </GlassSurface>

              <GlassSurface variant="card" contentClassName="p-5 sm:p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--paper-subtle)] text-[var(--ink)]">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-[var(--ink)]">
                  Friends-only circle
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                  Only accepted friends can Bro you. No spam, no algorithms, no
                  public noise.
                </p>
              </GlassSurface>

              <GlassSurface variant="card" contentClassName="p-5 sm:p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--ink)]">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-[var(--ink)]">
                  Always means something
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                  &ldquo;Good morning.&rdquo; &ldquo;Thinking of you.&rdquo;
                  &ldquo;You free?&rdquo; Somehow one word covers all of it.
                </p>
              </GlassSurface>
            </div>

            {/* 3-step flow */}
            <div className="mt-8 sm:mt-10">
              <GlassSurface
                variant="panel"
                contentClassName="grid gap-4 p-5 sm:grid-cols-3 sm:gap-6 sm:p-7"
              >
                {[
                  {
                    step: '01',
                    title: 'Claim your handle',
                    desc: 'Sign up and verify your email in seconds.',
                  },
                  {
                    step: '02',
                    title: 'Add your people',
                    desc: 'Browse the Bro Book or share your profile link.',
                  },
                  {
                    step: '03',
                    title: 'Tap Bro',
                    desc: 'Send a Bro anytime—reply in one tap.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3.5 sm:block">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold text-[var(--accent-ink)]">
                      {item.step}
                    </span>
                    <div className="sm:mt-3">
                      <h3 className="text-base font-bold text-[var(--ink)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--ink-soft)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </GlassSurface>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--mist)] py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 text-sm text-[var(--ink-soft)] sm:flex-row">
          <p>© {new Date().getFullYear()} Bro · One word, infinite connections.</p>
          <a
            href="https://github.com/cole-dexter/bro-app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--ink)] underline-offset-4 hover:underline"
          >
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
