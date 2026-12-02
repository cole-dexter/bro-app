'use client';

import { useEffect } from 'react';
import Link from 'next/link';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#faf8f4',
          color: '#111215',
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          padding: '24px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '420px',
            backgroundColor: '#ffffff',
            border: '1px solid #e5dfd3',
            borderRadius: '24px',
            padding: '36px 28px',
            textAlign: 'center',
            boxShadow: '0 14px 40px rgba(17, 18, 21, 0.07)',
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#b42318',
            }}
          >
            Critical Error
          </p>
          <h1 style={{ margin: '10px 0 8px', fontSize: '26px', fontWeight: 700 }}>
            Something went wrong
          </h1>
          <p style={{ margin: '0 0 24px', fontSize: '14px', color: '#525660', lineHeight: 1.5 }}>
            An unexpected error interrupted the app. Try reloading or returning home.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={reset}
              style={{
                backgroundColor: '#111215',
                color: '#ffffff',
                border: 'none',
                borderRadius: '14px',
                padding: '12px 22px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                backgroundColor: '#ffffff',
                color: '#111215',
                border: '1px solid #d5cdbd',
                borderRadius: '14px',
                padding: '12px 22px',
                fontSize: '14px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Go home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
