import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist',
  weight: '100 900',
});

const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata: Metadata = {
  title: "Bibinho's Espresso",
  description:
    'Guia diário de espresso e calibragem para Breville Bambino e Eureka Mignon Zero 55S',
  manifest: `${basePath}/manifest.json`,
  appleWebApp: {
    capable: true,
    title: "Bibinho's",
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: [
      { url: `${basePath}/favicon-32.png`, sizes: '32x32', type: 'image/png' },
      { url: `${basePath}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
    ],
    apple: `${basePath}/apple-icon.png`,
    shortcut: `${basePath}/favicon-32.png`,
  },
};

export const viewport: Viewport = {
  themeColor: '#1C1917',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="font-sans bg-canvas text-roast antialiased min-h-screen selection:bg-crema/20">
        {children}
      </body>
    </html>
  );
}
