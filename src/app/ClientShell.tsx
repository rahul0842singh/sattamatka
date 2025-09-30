'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import type { StaticImageData } from 'next/image';

export default function ClientShell({
  children,
  logo,
}: {
  children: React.ReactNode;
  logo: StaticImageData | string;
}) {
  const pathname = usePathname();
  const hideChrome = pathname.startsWith('/admin');

  return (
    <>
      {!hideChrome && <Navbar logo={logo} />}
      <main>{children}</main>
      {!hideChrome && <Footer />}
    </>
  );
}
