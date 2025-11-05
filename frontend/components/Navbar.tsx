'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';

export function Navbar() {
  const { connected } = useWallet();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="sticky top-0 z-40 bg-darker/95 backdrop-blur-sm border-b border-primary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              BoredFi
            </div>
          </Link>

          {/* Navigation Links */}
          {connected && (
            <div className="hidden md:flex items-center space-x-6">
              <Link
                href="/browse"
                className="text-white/70 hover:text-white transition-colors"
              >
                Browse Projects
              </Link>
              <Link
                href="/pumpfun"
                className="text-white/70 hover:text-white transition-colors"
              >
                Pump.fun Feed
              </Link>
              <Link
                href="/surveys"
                className="text-white/70 hover:text-white transition-colors"
              >
                Surveys
              </Link>
              <Link
                href="/submit"
                className="text-white/70 hover:text-white transition-colors"
              >
                List Project
              </Link>
            </div>
          )}

          {/* Wallet Button */}
          <div className="flex items-center">
            {mounted && <WalletMultiButton className="!bg-primary hover:!bg-purple-600 transition-colors" />}
          </div>
        </div>

        {/* Mobile Navigation */}
        {connected && (
          <div className="md:hidden pb-4 flex space-x-4 overflow-x-auto">
            <Link
              href="/browse"
              className="text-sm text-white/70 hover:text-white whitespace-nowrap"
            >
              Browse
            </Link>
            <Link
              href="/pumpfun"
              className="text-sm text-white/70 hover:text-white whitespace-nowrap"
            >
              Pump.fun
            </Link>
            <Link
              href="/surveys"
              className="text-sm text-white/70 hover:text-white whitespace-nowrap"
            >
              Surveys
            </Link>
            <Link
              href="/submit"
              className="text-sm text-white/70 hover:text-white whitespace-nowrap"
            >
              Submit
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

