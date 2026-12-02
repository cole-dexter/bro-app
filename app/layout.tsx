import type { Metadata, Viewport } from 'next';
import { Outfit, Manrope } from 'next/font/google';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

const display = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://bro-app-seven.vercel.app';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#faf8f4',
};

export const metadata: Metadata = {
  title: {
    default: 'Bro — Say it in one word',
    template: '%s · Bro',
  },
  description:
    'The minimalist social platform where the only message is "Bro". Add friends, tap once, stay effortlessly in touch.',
  metadataBase: new URL(appUrl),
  openGraph: {
    title: 'Bro — Say it in one word',
    description:
      'The minimalist social platform where the only message is "Bro". Add friends, tap once, stay effortlessly in touch.',
    type: 'website',
    siteName: 'Bro',
  },
  twitter: {
    card: 'summary',
    title: 'Bro — Say it in one word',
    description:
      'The minimalist social platform where the only message is "Bro".',
  },
  icons: {
    icon: [
      { url: '/logo/favicon.ico', sizes: 'any' },
      { url: '/logo/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/logo/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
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
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className={body.className}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
