'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Navbar } from '@/components/Navbar';
import { EarningsCounter } from '@/components/EarningsCounter';
import { useActivityTracker } from '@/hooks/useActivityTracker';

interface Token {
  mint: string;
  name: string;
  symbol: string;
  description?: string;
  image?: string;
  created_timestamp: number;
  market_cap?: number;
  price?: number;
}

export default function PumpFunPage() {
  const { connected, publicKey } = useWallet();
  const router = useRouter();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);
  const [sentiment, setSentiment] = useState<Record<string, { yes: number; no: number }>>({});
  const [usingMockData, setUsingMockData] = useState(false);

  useActivityTracker({ activityType: 'vote_tokens' });

  useEffect(() => {
    if (!connected) {
      router.push('/');
      return;
    }

    fetchTokens();
  }, [connected, router]);

  const fetchTokens = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await axios.get(`${API_URL}/api/activities/pumpfun/latest?limit=50`);
      setTokens(response.data);
      
      // Check if we got mock data (mock data has specific characteristics)
      if (response.data.length > 0 && response.data[0].symbol === 'BONK') {
        setUsingMockData(true);
        console.log('ℹ️ Using mock token data (PumpPortal API may be unavailable)');
      }
    } catch (error) {
      console.error('Error fetching tokens:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (vote: 'yes' | 'no') => {
    if (!publicKey || voting || !tokens[currentIndex]) return;

    setVoting(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await axios.post(`${API_URL}/api/votes/submit`, {
        walletAddress: publicKey.toString(),
        tokenAddress: tokens[currentIndex].mint,
        tokenName: tokens[currentIndex].name,
        vote,
      });

      console.log('✅ Vote submitted:', response.data);

      // Move to next token
      setCurrentIndex((prev) => (prev + 1) % tokens.length);
    } catch (error: any) {
      console.error('❌ Vote error:', error.response?.data || error.message);
      
      if (error.response?.status === 429) {
        alert('⏰ Too many votes. Please wait a moment!');
      } else if (error.response?.status === 400) {
        console.log('ℹ️ Already voted on this token, skipping...');
        // Just move to next token silently
        setCurrentIndex((prev) => (prev + 1) % tokens.length);
      } else {
        alert('Failed to submit vote. Please try again.');
      }
    } finally {
      setVoting(false);
    }
  };

  const currentToken = tokens[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!currentToken) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-96">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold mb-2">You've voted on all tokens!</h2>
          <p className="text-white/60 mb-6">Check back later for new launches</p>
          <button onClick={fetchTokens} className="btn-primary">
            Refresh Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <EarningsCounter />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Pump.fun Sentiment</h1>
          <p className="text-white/70">
            Vote on new token launches. Earn $0.001 per vote.
          </p>
          <div className="mt-4 text-sm text-white/50">
            Token {currentIndex + 1} of {tokens.length}
          </div>
          
          {/* Mock Data Warning */}
          {usingMockData && (
            <div className="mt-4 inline-block bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-2">
              <span className="text-yellow-400 text-sm">
                ⚠️ Using sample data - PumpPortal API unavailable
              </span>
            </div>
          )}
        </div>

        {/* Token Card */}
        <div className="bg-gradient-to-br from-dark via-darker to-dark border border-primary/30 rounded-3xl p-8 mb-8 shadow-2xl">
          {/* Token Image */}
          <div className="flex justify-center mb-6">
            <div className="w-32 h-32 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-2xl flex items-center justify-center">
              {currentToken.image ? (
                <img
                  src={currentToken.image}
                  alt={currentToken.name}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                <span className="text-5xl font-bold">
                  {currentToken.symbol.substring(0, 2)}
                </span>
              )}
            </div>
          </div>

          {/* Token Info */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">{currentToken.name}</h2>
            <div className="text-primary font-mono text-xl mb-4">${currentToken.symbol}</div>
            
            {currentToken.description && (
              <p className="text-white/70 max-w-2xl mx-auto mb-6">
                {currentToken.description}
              </p>
            )}

            {/* Token Stats */}
            <div className="flex justify-center gap-8 text-sm">
              {currentToken.market_cap && (
                <div>
                  <div className="text-white/50">Market Cap</div>
                  <div className="font-bold text-lg">
                    ${(currentToken.market_cap / 1000).toFixed(1)}K
                  </div>
                </div>
              )}
              {currentToken.price && (
                <div>
                  <div className="text-white/50">Price</div>
                  <div className="font-bold text-lg">
                    ${currentToken.price.toFixed(6)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Voting Buttons */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => handleVote('yes')}
              disabled={voting}
              className="bg-gradient-to-r from-green-500 to-secondary hover:from-green-600 hover:to-green-400 text-white font-bold py-6 px-8 rounded-xl text-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              👍 BULLISH
            </button>
            <button
              onClick={() => handleVote('no')}
              disabled={voting}
              className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white font-bold py-6 px-8 rounded-xl text-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              👎 BEARISH
            </button>
          </div>

          {/* Reward Info */}
          <div className="text-center text-white/50 text-sm">
            <div className="inline-flex items-center gap-2 bg-secondary/10 border border-secondary/30 rounded-lg px-4 py-2">
              <span>💰</span>
              <span>Earn $0.001 USDC per vote</span>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-dark/50 border border-white/10 rounded-xl p-6 text-center">
          <h3 className="font-bold mb-2">How It Works</h3>
          <p className="text-white/60 text-sm">
            Give your honest opinion on new token launches. Your sentiment helps projects
            understand market reception. Skip tokens you're unsure about.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          <div className="bg-dark/30 rounded-lg p-4">
            <div className="text-2xl font-bold text-primary">{tokens.length}</div>
            <div className="text-sm text-white/60">Tokens Available</div>
          </div>
          <div className="bg-dark/30 rounded-lg p-4">
            <div className="text-2xl font-bold text-secondary">{currentIndex}</div>
            <div className="text-sm text-white/60">Votes Cast</div>
          </div>
          <div className="bg-dark/30 rounded-lg p-4">
            <div className="text-2xl font-bold text-primary">
              ${(currentIndex * 0.001).toFixed(3)}
            </div>
            <div className="text-sm text-white/60">Session Earnings</div>
          </div>
        </div>
      </div>
    </div>
  );
}

