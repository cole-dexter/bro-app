import type { Metadata, Viewport } from 'next';
import { Outfit, Manrope } from 'next/font/google';
import './globals.css';
import GlassProvider from './components/glass-provider';
import ScenicBackdrop from './components/scenic-backdrop';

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

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://bro.codexnet.co';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f2e8' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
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
      { url: '/logo/favicon.svg', type: 'image/svg+xml' },
      { url: '/logo/favicon.ico', sizes: 'any' },
      { url: '/logo/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/logo/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/logo/favicon.svg',
    apple: '/logo/apple-touch-icon.png',
  },
};

const themeBootScript = `
(function() {
  try {
    var pref = localStorage.getItem('bro-theme') || 'system';
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = pref === 'dark' || (pref === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.dataset.theme = pref;
    var scene = localStorage.getItem('bro-scene') || 'golden-horizon';
    document.documentElement.dataset.scene = scene;
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={body.className}>
        <ScenicBackdrop />
        <div className="relative z-10">
          <GlassProvider>{children}</GlassProvider>
        </div>
      </body>
    </html>
  );
}
