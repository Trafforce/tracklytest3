import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { TelegramProvider } from '@/components/TelegramProvider';
import { AppProvider } from '@/components/AppProvider';

export const metadata: Metadata = {
  title: 'Trackly - Habit Tracker',
  description: 'Track your daily habits and progress',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#000000',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="bg-background text-text-primary min-h-screen">
        <TelegramProvider>
          <AppProvider>
            {children}
          </AppProvider>
        </TelegramProvider>
      </body>
    </html>
  );
}
