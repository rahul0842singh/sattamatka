import React from 'react';
import Link from 'next/link';

const Footer: React.FC = () => {
  return (
    <footer className="bg-black text-white border-t border-neutral-700 px-4 md:px-8 py-6">
      <div className="max-w-6xl mx-auto">
        {/* Top paragraph */}
        <p className="text-sm md:text-base text-neutral-300 text-center max-w-4xl mx-auto">
          We can use real-time Twitter trends in order to have a better understanding of what hot topics are being discussed across the world on social media at any given moment.
          This information is collected via Twitter Trends. The best place to track the world is on Twitter.
          All of the current big events are tweeted about by its users, and they quickly become trends.
        </p>

        {/* TOP ROW: SOCIAL ICONS LEFT + LINKS RIGHT */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-6">
          {/* Social Icons with colors */}
          <div className="flex justify-center md:justify-start space-x-3 mb-4 md:mb-0">
            {/* X (Twitter) */}
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1DA1F2" className="w-8 h-8 hover:opacity-80">
                <path d="M17.23 3H20.29L13.6 11.11L21.5 21H15.5L10.72 15.12L5.21 21H2.15L9.24 12.38L1.75 3H7.91L12.24 8.36L17.23 3ZM16.17 19.27H17.82L8.65 4.64H6.89L16.17 19.27Z" />
              </svg>
            </a>

            {/* Facebook */}
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1877F2" className="w-8 h-8 hover:opacity-80">
                <path d="M22 12C22 6.48 17.52 2 12 2S2 6.48 2 12c0 5 3.66 9.13 8.44 9.88v-6.99H8.07v-2.89h2.37V9.93c0-2.34 1.38-3.64 3.5-3.64 1.01 0 2.06.18 2.06.18v2.26h-1.16c-1.15 0-1.51.71-1.51 1.43v1.72h2.57l-.41 2.89h-2.16v6.99C18.34 21.13 22 17 22 12z" />
              </svg>
            </a>

            {/* Instagram */}
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-8 h-8 hover:opacity-80">
                <defs>
                  <linearGradient id="instagramGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F58529" />
                    <stop offset="50%" stopColor="#DD2A7B" />
                    <stop offset="100%" stopColor="#8134AF" />
                  </linearGradient>
                </defs>
                <path fill="url(#instagramGradient)" d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2c1.66 0 3 1.34 3 3v10c0 1.66-1.34 3-3 3H7c-1.66 0-3-1.34-3-3V7c0-1.66 1.34-3 3-3h10zM12 7a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6zm4.5-3a1.5 1.5 0 110 3 1.5 1.5 0 010-3z" />
              </svg>
            </a>

            {/* YouTube */}
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FF0000" className="w-8 h-8 hover:opacity-80">
                <path d="M21.58 6.2a2.72 2.72 0 00-1.9-1.9C18.04 4 12 4 12 4s-6.04 0-7.68.3a2.72 2.72 0 00-1.9 1.9C2 7.84 2 12 2 12s0 4.16.42 5.8a2.72 2.72 0 001.9 1.9C5.96 20 12 20 12 20s6.04 0 7.68-.3a2.72 2.72 0 001.9-1.9C22 16.16 22 12 22 12s0-4.16-.42-5.8zM10 15.46V8.54L15.5 12 10 15.46z" />
              </svg>
            </a>
          </div>

          {/* Right Side Links */}
          <div className="flex flex-wrap justify-center md:justify-end gap-2">
            <Link href="/terms" className="bg-[#2d1b69] text-white text-sm px-3 py-1.5 rounded">
              Terms
            </Link>
            <Link href="/contact" className="bg-[#2d1b69] text-white text-sm px-3 py-1.5 rounded">
              Contact Us
            </Link>
            <Link href="/privacy" className="bg-[#2d1b69] text-white text-sm px-3 py-1.5 rounded">
              Privacy Policy
            </Link>
            <Link href="/cookie" className="bg-[#2d1b69] text-white text-sm px-3 py-1.5 rounded">
              Cookie Policy
            </Link>
            <Link href="/about" className="bg-[#2d1b69] text-white text-sm px-3 py-1.5 rounded">
              About Us
            </Link>
            <Link href="/blog" className="bg-[#2d1b69] text-white text-sm px-3 py-1.5 rounded">
              Blog
            </Link>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-neutral-700 mt-6" />

        {/* Copyright */}
        <p className="text-center text-xs md:text-sm text-neutral-400 mt-4">
          Copyright © 2020 - 2024, All rights reserved, Made with love in India
        </p>
      </div>
    </footer>
  );
};

export default Footer;
