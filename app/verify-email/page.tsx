'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function VerifyEmail() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get('email');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSendCode = async () => {
    if (!email) return;
    
    setIsLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/send-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Verification code sent successfully!');
        setIsSuccess(true);
      } else {
        setMessage(data.error || 'Failed to send verification code');
        setIsSuccess(false);
      }
    } catch (error) {
      setMessage('An error occurred while sending the verification code');
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !code) return;

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Email verified successfully! Redirecting to login...');
        setIsSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        setMessage(data.error || 'Failed to verify code');
        setIsSuccess(false);
      }
    } catch (error) {
      setMessage('An error occurred while verifying the code');
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-gray-50">
      <div className="z-10 w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 shadow-xl">
        <div className="flex flex-col items-center justify-center space-y-3 border-b border-gray-200 bg-white px-4 py-6 pt-8 text-center sm:px-16">
          <h3 className="text-xl font-semibold">Verify Your Email</h3>
          <p className="text-sm text-gray-500">
            We've sent a verification code to {email}
          </p>
        </div>
        
        <div className="flex flex-col space-y-4 bg-gray-50 px-4 py-8 sm:px-16">
          {message && (
            <div className={`p-3 rounded-md text-sm ${
              isSuccess 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message}
            </div>
          )}

          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label
                htmlFor="code"
                className="block text-xs text-gray-600 uppercase"
              >
                Verification Code
              </label>
              <input
                id="code"
                name="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                maxLength={6}
                required
                className="mt-1 block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-black focus:outline-none focus:ring-black sm:text-sm"
              />
            </div>
            
            <button
              type="submit"
              disabled={isLoading || !code}
              className="flex h-10 w-full items-center justify-center rounded-md border text-sm transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed bg-black text-white hover:bg-gray-800"
            >
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>

          <div className="text-center space-y-2">
            <button
              onClick={handleSendCode}
              disabled={isLoading}
              className="text-sm text-gray-600 hover:text-gray-800 disabled:opacity-50"
            >
              {isLoading ? 'Sending...' : "Didn't receive the code? Send again"}
            </button>
            
            <p className="text-sm text-gray-600">
              {'Already verified? '}
              <Link href="/login" className="font-semibold text-gray-800">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
