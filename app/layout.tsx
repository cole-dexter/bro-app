import type { Metadata } from 'next';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: 'Bro - The Simplest Social Media Platform',
  description: 'Connect with friends by sending "Bro". One word, infinite connections.',
  metadataBase: new URL('https://bro.codexnet.co'),
  icons: {
    icon: '/logo/favicon.ico',
    shortcut: '/logo/favicon.ico',
    apple: '/logo/apple-touch-icon.png',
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
