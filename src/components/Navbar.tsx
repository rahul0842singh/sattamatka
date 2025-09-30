'use client';

import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';

export type NavItem = {
  label: string;
  href: string;
};

interface NavbarProps {
  /** Your logo image import or URL */
  logo: StaticImageData | string;
  /** Optional alt text for the logo */
  alt?: string;
  /** Optional navigation items (shown on md+ screens) */
  items?: NavItem[];
}

export default function Navbar({
  logo,
  alt = 'Website Logo',
}: NavbarProps) {
  return (
    <nav className="w-full bg-black text-white top-0 z-50">
      {/* Top bar (matches your provided height & centering) */}
      <div className="h-[90px] flex items-center justify-between px-4 md:px-6">
        {/* Center: Logo */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <Link href="/" aria-label="Go to homepage" className="block">
            <Image
              src={logo}
              alt={alt}
              width={140}
              height={140}
              className="object-contain select-none pointer-events-none mt-[7%] md:mt-0"
              priority
            />
          </Link>
        </div>

        <div className="md:hidden w-9" />
      </div>
    </nav>
  );
}
