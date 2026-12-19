import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppHeader } from '@/components/app-header';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'JobPilot AI — Production-Ready AI Job Application Automation Platform',
  description:
    'AI-powered career automation engine. Match verified skills, generate tailored application answers and cold emails, and automate applications with human-in-the-loop safety.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark antialiased`}>
      <body className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans pb-16 lg:pb-0">
        <AppHeader />
        <main className="flex-1 w-full">{children}</main>
        <MobileBottomNav />
      </body>
    </html>
  );
}
