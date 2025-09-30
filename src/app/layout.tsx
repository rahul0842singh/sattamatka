import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import logo from '@/images/logo.webp';
import ClientShell from './ClientShell';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Satta matka King',
  description: 'Company and its affiliates own and operate several online auto classified and automotive information portals including without limitation www.cartrustindia.com and mobile applications thereof (collectively referred to as "Portals"). Company is inter alia also engaged in providing technology enabled digital marketing, engaged in providing lead generation, digital marketing, business auxiliary  services utilizing proprietary standards and specifications, sales and business techniques such as vehicle inspections',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ClientShell logo={logo}>{children}</ClientShell>
      </body>
    </html>
  );
}
