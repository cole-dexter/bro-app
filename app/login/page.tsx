'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Form } from 'app/form';
import { signIn, useSession } from 'next-auth/react';
import { SubmitButton } from 'app/submit-button';
import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';

function LoginContent() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { data: session, status } = useSession();

  // Redirect if already logged in
  useEffect(() => {
    if (status === 'authenticated' && session) {
      router.push('/protected');
    }
  }, [status, session, router]);

  const handleSignIn = async (formData: FormData) => {
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        redirect: true,
        callbackUrl: '/protected',
        email: formData.get('email') as string,
        password: formData.get('password') as string,
      });

      // Note: With redirect: true, this code won't execute as the page will redirect
      // But we keep it for error handling in case redirect fails
      if (result?.error) {
        if (result.error === 'Please verify your email before signing in') {
          setError('Please verify your email before signing in. Check your inbox for a verification code.');
        } else {
          setError('Invalid email/username or password');
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setError('An error occurred during sign in');
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while checking authentication
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render login form if already authenticated
  if (status === 'authenticated') {
    return null;
  }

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

export default function Login() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
