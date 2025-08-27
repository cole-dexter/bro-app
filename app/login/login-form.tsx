'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Form } from '../form';
import { SubmitButton } from '../submit-button';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async (formData: FormData) => {
    setIsLoading(true);
    setError('');

    try {
      // Use server action for authentication
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.get('email'),
          password: formData.get('password'),
        }),
      });

      const result = await response.json();

      if (result.error) {
        if (result.error === 'Please verify your email before signing in') {
          setError('Please verify your email before signing in. Check your inbox for a verification code.');
        } else {
          setError('Invalid email/username or password');
        }
      } else if (result.success) {
        // Redirect to dashboard on success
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro Logo"
              width={120}
              height={40}
              className="h-12 w-auto mx-auto mb-2"
              priority
            />
          </Link>
          <p className="text-gray-600">Welcome back! Let&apos;s get you connected.</p>
        </div>

        {/* Login Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm">
              {error}
              {error.includes('verify your email') && (
                <div className="mt-3">
                  <Link 
                    href={`/verify-email?email=${encodeURIComponent('')}`} 
                    className="text-red-600 underline hover:text-red-800 font-medium"
                  >
                    Go to verification page
                  </Link>
                </div>
              )}
            </div>
          )}
          
          <Form action={handleSignIn} isLogin={true}>
            <SubmitButton disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </SubmitButton>
          </Form>

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm">
              {"Don&apos;t have an account? "}
              <Link href="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
                Sign up
              </Link>
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link 
            href="/" 
            className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
