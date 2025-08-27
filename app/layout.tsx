import './globals.css';

import { GeistSans } from 'geist/font/sans';

let title = 'Bro - Just say Bro';
let description =
  'The simplest social media platform. One word, infinite connections. Press a button, send "Bro", stay connected.';

export const metadata = {
  title,
  description,
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  metadataBase: new URL('https://bro-app.vercel.app'),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={GeistSans.variable}>{children}</body>
    </html>
  );
}
