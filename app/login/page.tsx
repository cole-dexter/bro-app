'use client';

import Link from 'next/link';
import { Form } from 'app/form';
import { signIn } from 'app/auth';
import { SubmitButton } from 'app/submit-button';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async (formData: FormData) => {
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        redirect: false,
        email: formData.get('email') as string,
        password: formData.get('password') as string,
      });

      if (result?.error) {
        if (result.error === 'Please verify your email before signing in') {
          setError('Please verify your email before signing in. Check your inbox for a verification code.');
        } else {
          setError('Invalid email/username or password');
        }
      } else if (result?.ok) {
        router.push('/protected');
      }
    } catch (error: any) {
      setError('An error occurred during sign in');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gray-50">
      <div className="z-10 w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 shadow-xl">
        <div className="flex flex-col items-center justify-center space-y-3 border-b border-gray-200 bg-white px-4 py-6 pt-8 text-center sm:px-16">
          <h3 className="text-xl font-semibold">Sign In</h3>
          <p className="text-sm text-gray-500">
            Use your email/username and password to sign in
          </p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-sm">
            {error}
            {error.includes('verify your email') && (
              <div className="mt-2">
                <Link 
                  href={`/verify-email?email=${encodeURIComponent('')}`} 
                  className="text-red-600 underline hover:text-red-800"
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
          <p className="text-center text-sm text-gray-600">
            {"Don't have an account? "}
            <Link href="/register" className="font-semibold text-gray-800">
              Sign up
            </Link>
            {' for free.'}
          </p>
        </Form>
      </div>
    </div>
  );
}
