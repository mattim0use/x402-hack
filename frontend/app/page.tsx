'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { EarningsCounter } from '@/components/EarningsCounter';
import { useActivityTracker } from '@/hooks/useActivityTracker';

export default function Home() {
  const { connected } = useWallet();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Track activity on home page
  useActivityTracker({ activityType: 'browse_home' });

  if (!connected) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-4xl">
          {/* Logo */}
          <h1 className="text-6xl md:text-8xl font-bold mb-6">
            <span className="bg-gradient-to-r from-primary via-purple-400 to-secondary bg-clip-text text-transparent">
              BoredFi
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-2xl md:text-3xl text-white/80 mb-4">
            The Trencher Town Square
          </p>
          <p className="text-lg md:text-xl text-white/60 mb-12">
            Get paid to research crypto. Learn, vote, earn.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-dark/50 backdrop-blur p-6 rounded-xl border border-primary/20 card-hover">
              <div className="text-4xl mb-3">💰</div>
              <h3 className="text-xl font-bold mb-2">Earn While Browsing</h3>
              <p className="text-white/60">
                Get paid $0.0001/second just for browsing projects
              </p>
            </div>

            <div className="bg-dark/50 backdrop-blur p-6 rounded-xl border border-primary/20 card-hover">
              <div className="text-4xl mb-3">🗳️</div>
              <h3 className="text-xl font-bold mb-2">Vote on Tokens</h3>
              <p className="text-white/60">
                Give sentiment on pump.fun launches, earn $0.001/vote
              </p>
            </div>

            <div className="bg-dark/50 backdrop-blur p-6 rounded-xl border border-primary/20 card-hover">
              <div className="text-4xl mb-3">📋</div>
              <h3 className="text-xl font-bold mb-2">Complete Surveys</h3>
              <p className="text-white/60">
                Share your thoughts, earn $0.10-$0.50 per survey
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="space-y-4">
            {mounted && <WalletMultiButton className="!btn-primary !text-xl !py-4 !px-8" />}
            <p className="text-sm text-white/40">
              Connect your Phantom wallet to start earning
            </p>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-3xl font-bold text-primary">$12,450</div>
              <div className="text-sm text-white/60">Total Paid Out</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-secondary">2,341</div>
              <div className="text-sm text-white/60">Active Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">156</div>
              <div className="text-sm text-white/60">Listed Projects</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-secondary">8,942</div>
              <div className="text-sm text-white/60">Votes Cast</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <EarningsCounter />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Welcome Back, Trencher
          </h2>
          <p className="text-xl text-white/70">
            Start earning by exploring the ecosystem
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/browse" className="block">
            <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-8 rounded-xl border border-primary/30 card-hover text-center">
              <div className="text-5xl mb-4">📚</div>
              <h3 className="text-2xl font-bold mb-2">Browse Projects</h3>
              <p className="text-white/60 mb-4">
                Earn $0.0001/sec while learning about new tokens
              </p>
              <div className="btn-primary inline-block">Start Browsing →</div>
            </div>
          </Link>

          <Link href="/pumpfun" className="block">
            <div className="bg-gradient-to-br from-secondary/20 to-secondary/5 p-8 rounded-xl border border-secondary/30 card-hover text-center">
              <div className="text-5xl mb-4">🚀</div>
              <h3 className="text-2xl font-bold mb-2">Pump.fun Feed</h3>
              <p className="text-white/60 mb-4">
                Vote bullish/bearish on new launches
              </p>
              <div className="btn-secondary inline-block">Start Voting →</div>
            </div>
          </Link>

          <Link href="/surveys" className="block">
            <div className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 p-8 rounded-xl border border-purple-500/30 card-hover text-center">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-2xl font-bold mb-2">Take Surveys</h3>
              <p className="text-white/60 mb-4">
                Share opinions, earn $0.25+ per survey
              </p>
              <div className="btn-primary inline-block">View Surveys →</div>
            </div>
          </Link>

          <Link href="/submit" className="block">
            <div className="bg-gradient-to-br from-pink-500/20 to-pink-500/5 p-8 rounded-xl border border-pink-500/30 card-hover text-center">
              <div className="text-5xl mb-4">📢</div>
              <h3 className="text-2xl font-bold mb-2">List Project</h3>
              <p className="text-white/60 mb-4">
                Get exposure and user feedback
              </p>
              <div className="btn-primary inline-block">Submit Now →</div>
            </div>
          </Link>
        </div>

        {/* How It Works */}
        <div className="mt-16">
          <h3 className="text-3xl font-bold text-center mb-8">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h4 className="text-xl font-bold mb-2">Connect Wallet</h4>
              <p className="text-white/60">
                Use your Phantom wallet to connect instantly
              </p>
            </div>

            <div className="text-center">
              <div className="bg-secondary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h4 className="text-xl font-bold mb-2">Start Earning</h4>
              <p className="text-white/60">
                Browse, vote, and take surveys to earn USDC
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h4 className="text-xl font-bold mb-2">Get Paid</h4>
              <p className="text-white/60">
                Instant settlements via x402 directly to your wallet
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

