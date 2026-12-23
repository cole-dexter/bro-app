'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import BrandLogo from '../components/brand-logo';
import GlassSurface from '../components/glass-surface';
import ThemeToggle from '../components/theme-toggle';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialEmail = searchParams.get('email') || '';
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSendCode = async () => {
    if (!email.trim()) {
      setMessage('Enter your email address first.');
      setIsSuccess(false);
      return;
    }

    setIsResending(true);
    setMessage('');

    try {
      const response = await fetch('/api/send-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage('If your account is awaiting verification, a code may be sent. Please check your inbox.');
        setIsSuccess(true);
      } else {
        setMessage(data.error || 'Failed to send verification code.');
        setIsSuccess(false);
      }
    } catch {
      setMessage('An error occurred while sending the verification code.');
      setIsSuccess(false);
    } finally {
      setIsResending(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !code.trim()) return;

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim(), code: code.trim() }),
      });

      const data = await response.json<{ error?: string }>();

      if (response.ok) {
        setMessage('Email verified! Redirecting you to sign in...');
        setIsSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 1500);
      } else {
        setMessage(data.error || 'Invalid or expired verification code.');
        setIsSuccess(false);
      }
    } catch {
      setMessage('An error occurred while verifying the code.');
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell items-center justify-center px-4 py-10 sm:px-6 sm:py-12">
      <div className="absolute right-4 top-4 z-30">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md fade-up">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <BrandLogo className="mx-auto mb-3 h-10 w-auto" width={116} height={38} priority />
          </Link>
          <h1 className="text-2xl font-bold text-[var(--ink)]">Verify your email</h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            {initialEmail ? (
              <>
                Check for a 6-digit code at{' '}
                <span className="font-semibold text-[var(--ink)]">{initialEmail}</span>
              </>
            ) : (
              'Enter your email and 6-digit verification code.'
            )}
          </p>
        </div>

        <GlassSurface variant="panel" contentClassName="p-6 sm:p-8">
          {message && (
            <div
              role="status"
              className={`mb-5 rounded-2xl px-4 py-3 text-sm font-medium ${
                isSuccess
                  ? 'bg-[var(--success-soft)] text-[var(--success)]'
                  : 'bg-[var(--danger-soft)] text-[var(--danger)]'
              }`}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleVerifyCode} className="space-y-4">
            {!initialEmail && (
              <div>
                <label
                  htmlFor="verify-email"
                  className="mb-1.5 block text-sm font-semibold text-[var(--ink)]"
                >
                  Email address
                </label>
                <input
                  id="verify-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  required
                  className="field-input"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="code"
                className="mb-1.5 block text-sm font-semibold text-[var(--ink)]"
              >
                6-digit verification code
              </label>
              <input
                id="code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                required
                className="field-input text-center font-mono text-2xl font-bold tracking-[0.35em]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || code.length < 6 || !email.trim()}
              className="btn-primary w-full"
            >
              {isLoading ? 'Verifying...' : 'Verify email'}
            </button>
          </form>

          <div className="mt-6 space-y-3 text-center">
            <button
              type="button"
              onClick={handleSendCode}
              disabled={isResending || isLoading}
              className="text-sm font-semibold text-[var(--ink)] underline-offset-2 hover:underline disabled:opacity-50"
            >
              {isResending ? 'Sending code...' : "Didn't get a code? Resend"}
            </button>

            <div className="text-sm text-[var(--ink-soft)]">
              Already verified?{' '}
              <Link
                href="/login"
                className="font-bold text-[var(--ink)] underline-offset-2 hover:underline"
              >
                Sign in
              </Link>
            </div>
          </div>
        </GlassSurface>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailForm() {
  return (
    <Suspense
      fallback={
        <div className="app-shell items-center justify-center px-6">
          <div className="w-full max-w-md space-y-4">
            <div className="skeleton mx-auto h-10 w-32" />
            <div className="skeleton h-64 w-full rounded-[1.5rem]" />
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
