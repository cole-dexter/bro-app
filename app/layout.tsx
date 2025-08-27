import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bro - The Simplest Social Media Platform',
  description: 'Connect with friends by sending "Bro". One word, infinite connections.',
  metadataBase: new URL('https://bro.codexnet.co'),
  icons: {
    icon: [
      { url: '/logo/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/logo/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/logo/favicon.ico',
    apple: '/logo/apple-touch-icon.png',
    other: [
      {
        rel: 'android-chrome-192x192',
        url: '/logo/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        rel: 'android-chrome-512x512',
        url: '/logo/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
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
      <body>{children}</body>
    </html>
  );
}
