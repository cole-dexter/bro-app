'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// Force dynamic rendering to prevent static generation issues
export const dynamic = 'force-dynamic';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Error occurred:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center px-6">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <Image
              src="/logo/logo_black_small.png"
              alt="Bro Logo"
              width={120}
              height={40}
              className="h-12 w-auto mx-auto mb-4"
              priority
            />
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Oops! Something went wrong
          </h1>
          <p className="text-xl text-gray-600 max-w-lg mx-auto">
            We&apos;re sorry, but something unexpected happened. Don&apos;t worry, it&apos;s not you - it&apos;s us.
          </p>
        </div>

        {/* Error Details Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20 mb-8">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-white text-3xl">⚠️</span>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Error Details</h2>
            <p className="text-gray-600">Here&apos;s what we know about what went wrong:</p>
          </div>

          {/* Error Information */}
          <div className="bg-gray-50 rounded-2xl p-6 mb-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Error Message
                </label>
                <div className="bg-white rounded-xl p-3 border border-gray-200">
                  <code className="text-sm text-red-600 break-words">
                    {error.message || 'An unexpected error occurred'}
                  </code>
                </div>
              </div>

              {error.digest && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Error ID
                  </label>
                  <div className="bg-white rounded-xl p-3 border border-gray-200">
                    <code className="text-sm text-gray-600 font-mono">
                      {error.digest}
                    </code>
                  </div>
                </div>
              )}

              {error.stack && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stack Trace
                  </label>
                  <details className="bg-white rounded-xl border border-gray-200">
                    <summary className="p-3 cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                      Click to view technical details
                    </summary>
                    <div className="p-3 border-t border-gray-200">
                      <pre className="text-xs text-gray-600 overflow-x-auto whitespace-pre-wrap">
                        {error.stack}
                      </pre>
                    </div>
                  </details>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={reset}
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-2xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-2xl hover:border-gray-400 hover:text-gray-800 transition-all duration-200 text-center"
            >
              Go Home
            </Link>
          </div>
        </div>

        {/* Help Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-white/20">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">
            Need Help?
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                <span className="text-white text-lg">🔄</span>
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Refresh the Page</h4>
              <p className="text-sm text-gray-600">
                Sometimes a simple refresh can resolve the issue
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                <span className="text-white text-lg">🏠</span>
              </div>
              <h4 className="font-medium text-gray-900 mb-2">Return Home</h4>
              <p className="text-sm text-gray-600">
                Navigate back to the main page and try again
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">
            If this problem persists, please contact support with the Error ID above.
          </p>
        </div>
      </div>
    </div>
  );
}
