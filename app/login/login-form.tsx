'use client';

import Link from 'next/link';
import { Form } from '../form';
import { SubmitButton } from '../submit-button';
import BrandLogo from '../components/brand-logo';
import GlassSurface from '../components/glass-surface';
import ThemeToggle from '../components/theme-toggle';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async (formData: FormData) => {
    setIsLoading(true);
    setError('');
    const email = String(formData.get('email') || '').trim();
    setEmailValue(email);

    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password: formData.get('password'),
        }),
      });

      const result = await response.json<{ error?: string; success?: boolean }>();

      if (result.error) {
        if (result.error === 'Please verify your email before signing in') {
          setError(
            'Please verify your email before signing in. Check your inbox for your 6-digit code.'
          );
        } else {
          setError(result.error || 'Invalid email/username or password');
        }
      } else if (result.success) {
        router.push('/protected');
      }
    } catch {
      setError('An error occurred during sign in. Please try again.');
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
          <h1 className="text-2xl font-bold text-[var(--ink)]">Welcome back</h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            Sign in to keep it simple.
          </p>
        </div>

        <GlassSurface variant="panel" contentClassName="p-6 sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-2xl bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
            >
              {error}
              {error.includes('verify your email') && (
                <div className="mt-2">
                  <Link
                    href={`/verify-email?email=${encodeURIComponent(emailValue)}`}
                    className="font-bold underline"
                  >
                    Go to verification page
                  </Link>
                </div>
              )}
            </div>
          )}

          <Form action={handleSignIn} isLogin={true}>
            <SubmitButton disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </SubmitButton>
          </Form>

          <div className="mt-6 text-center text-sm text-[var(--ink-soft)]">
            Don&apos;t have an account?{' '}
            <Link
              href="/register"
              className="font-bold text-[var(--ink)] underline-offset-2 hover:underline"
            >
              Sign up
            </Link>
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
