import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { Analytics } from '@vercel/analytics/react';

const plex = localFont({
  variable: '--font-plex',
  src: [
    { path: './fonts/plex-400.woff2', weight: '400' },
    { path: './fonts/plex-500.woff2', weight: '500' },
    { path: './fonts/plex-600.woff2', weight: '600' },
  ],
});
const mono = localFont({ variable: '--font-plex-mono', src: './fonts/plex-mono.woff2' });
const newsreader = localFont({
  variable: '--font-serif',
  src: [
    { path: './fonts/newsreader.woff2', weight: '200 800', style: 'normal' },
    { path: './fonts/newsreader-italic.woff2', weight: '200 800', style: 'italic' },
  ],
});
const description =
  'A Work in Progress — Evan Sinocchi’s projects and field notes on engineering and everyday life.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://esinocchi.me'),
  title: 'Evan Sinocchi',
  description,
  openGraph: {
    title: 'Evan Sinocchi',
    description,
    images: [
      {
        url: '/og-home.png',
        width: 1200,
        height: 630,
        alt: 'Evan Sinocchi',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Evan Sinocchi',
    description,
    images: [
      {
        url: '/og-home.png',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plex.variable} ${mono.variable} ${newsreader.variable} antialiased`}>
        {children}
        {process.env.VERCEL === '1' && <Analytics />}
      </body>
    </html>
  );
}
