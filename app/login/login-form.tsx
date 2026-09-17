'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Form } from '../form';
import { SubmitButton } from '../submit-button';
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
    const email = String(formData.get('email') || '');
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

      const result = await response.json();

      if (result.error) {
        if (result.error === 'Please verify your email before signing in') {
          setError(
            'Please verify your email before signing in. Check your inbox for a verification code.'
          );
        } else {
          setError('Invalid email/username or password');
        }
      } else if (result.success) {
        router.push('/protected');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setError('An error occurred during sign in');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md fade-up">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro"
              width={120}
              height={40}
              className="mx-auto mb-3 h-11 w-auto"
              priority
            />
          </Link>
          <p className="text-[var(--ink-soft)]">Welcome back. Keep it simple.</p>
        </div>

        <div className="surface rounded-[1.5rem] p-7 sm:p-8">
          {error && (
            <div className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
              {error.includes('verify your email') && (
                <div className="mt-2">
                  <Link
                    href={`/verify-email?email=${encodeURIComponent(emailValue)}`}
                    className="font-semibold text-red-700 underline"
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
            <Link href="/register" className="font-semibold text-[var(--accent-strong)]">
              Sign up
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
