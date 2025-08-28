import type { Metadata } from 'next';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'Bro - The Simplest Social Media Platform',
  description: 'Connect with friends by sending a Bro. One word, infinite connections.',
  metadataBase: new URL('https://bro.codexnet.co'),
  icons: {
    icon: [
      { url: '/logo/favicon.ico', sizes: 'any' },
      { url: '/logo/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/logo/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/logo/favicon.ico',
    apple: '/logo/apple-touch-icon.png',
    other: [
      { rel: 'icon', url: '/logo/favicon.ico', type: 'image/x-icon' },
      { rel: 'shortcut icon', url: '/logo/favicon.ico', type: 'image/x-icon' },
      { rel: 'apple-touch-icon', url: '/logo/apple-touch-icon.png' },
      { rel: 'android-chrome-192x192', url: '/logo/android-chrome-192x192.png', sizes: '192x192' },
      { rel: 'android-chrome-512x512', url: '/logo/android-chrome-512x512.png', sizes: '512x512' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
