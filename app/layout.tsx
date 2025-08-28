import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bro - The Simplest Social Media Platform',
  description: 'Connect with friends by sending "Bro". One word, infinite connections.',
  metadataBase: new URL('https://bro.codexnet.co'),
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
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
