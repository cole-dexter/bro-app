'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import BrandLogo from './components/brand-logo';
import GlassSurface from './components/glass-surface';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="app-shell items-center justify-center px-6 py-12">
      <div className="w-full max-w-md text-center fade-up">
        <Link href="/" className="inline-block">
          <BrandLogo className="mx-auto mb-6 h-10 w-auto" width={108} height={36} priority />
        </Link>

        <GlassSurface variant="panel" contentClassName="p-8 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--danger)]">
            Something went wrong
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            That wasn&apos;t supposed to happen
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-soft)]">
            An unexpected error occurred. Try again or head back home.
          </p>

          {error.digest && (
            <p className="mt-4 rounded-xl bg-[var(--paper-subtle)] px-3 py-2 font-mono text-xs text-[var(--ink-soft)]">
              Error ID: {error.digest}
            </p>
          )}

          <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
            <button type="button" onClick={reset} className="btn-primary text-sm">
              Try again
            </button>
            <Link href="/" className="btn-secondary text-sm">
              Go home
            </Link>
          </div>
        </GlassSurface>
      </div>
    </div>
  );
}
