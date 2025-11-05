'use client';

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Navbar } from '@/components/Navbar';
import { EarningsCounter } from '@/components/EarningsCounter';

export default function SubmitPage() {
  const { connected, publicKey } = useWallet();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    ticker: '',
    description: '',
    websiteUrl: '',
    tokenAddress: '',
    logoUrl: '',
    rewardPerView: '0.0001',
    payInProjectToken: false,
    featured: false,
  });

  if (!connected) {
    router.push('/');
    return null;
  }

  const listingFee = formData.featured ? '200' : '50';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!publicKey) return;

    // TODO: Implement actual payment transaction
    // For now, we'll use a mock transaction signature
    const mockSignature = `mock_tx_${Date.now()}`;

    setSubmitting(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await axios.post(`${API_URL}/api/projects/submit`, {
        ...formData,
        listingFee,
        walletAddress: publicKey.toString(),
        transactionSignature: mockSignature,
        paymentToken: formData.payInProjectToken
          ? formData.tokenAddress
          : process.env.NEXT_PUBLIC_USDC_TOKEN_ADDRESS,
      });

      alert('Project submitted successfully!');
      router.push('/browse');
    } catch (error) {
      console.error('Error submitting project:', error);
      alert('Failed to submit project. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <EarningsCounter />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">List Your Project</h1>
          <p className="text-white/70">
            Get exposure to thousands of trenchers and gather valuable feedback
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Info */}
          <div className="bg-dark/50 backdrop-blur border border-primary/20 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Project Information</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Project Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                  placeholder="My Awesome Token"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Ticker Symbol *
                </label>
                <input
                  type="text"
                  required
                  value={formData.ticker}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      ticker: e.target.value.toUpperCase(),
                    })
                  }
                  className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                  placeholder="TOKEN"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                  rows={4}
                  placeholder="Describe your project..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Website URL
                  </label>
                  <input
                    type="url"
                    value={formData.websiteUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, websiteUrl: e.target.value })
                    }
                    className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                    placeholder="https://mytoken.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Token Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.tokenAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, tokenAddress: e.target.value })
                    }
                    className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none font-mono text-sm"
                    placeholder="Token contract address"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={formData.logoUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, logoUrl: e.target.value })
                  }
                  className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>

          {/* Payment Settings */}
          <div className="bg-dark/50 backdrop-blur border border-primary/20 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Rewards & Payment</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Reward Per View (USDC)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.rewardPerView}
                  onChange={(e) =>
                    setFormData({ ...formData, rewardPerView: e.target.value })
                  }
                  className="w-full bg-darker border border-white/10 rounded-lg p-3 text-white focus:border-primary focus:outline-none"
                />
                <p className="text-sm text-white/50 mt-1">
                  How much users earn for viewing your project
                </p>
              </div>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.payInProjectToken}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      payInProjectToken: e.target.checked,
                    })
                  }
                  className="w-5 h-5 text-primary focus:ring-primary rounded"
                />
                <span className="text-sm">
                  Pay users in my project token instead of USDC
                </span>
              </label>
            </div>
          </div>

          {/* Listing Type */}
          <div className="bg-dark/50 backdrop-blur border border-primary/20 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-4">Listing Type</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label
                className={`cursor-pointer p-6 rounded-xl border-2 transition-all ${
                  !formData.featured
                    ? 'border-primary bg-primary/10'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="listing-type"
                  checked={!formData.featured}
                  onChange={() => setFormData({ ...formData, featured: false })}
                  className="sr-only"
                />
                <div className="text-center">
                  <div className="text-2xl font-bold mb-2">Basic Listing</div>
                  <div className="text-3xl font-bold text-primary mb-2">
                    $50 SOL
                  </div>
                  <ul className="text-sm text-white/70 space-y-1 text-left">
                    <li>✓ 7 days featured</li>
                    <li>✓ Standard placement</li>
                    <li>✓ User feedback</li>
                  </ul>
                </div>
              </label>

              <label
                className={`cursor-pointer p-6 rounded-xl border-2 transition-all ${
                  formData.featured
                    ? 'border-secondary bg-secondary/10'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="listing-type"
                  checked={formData.featured}
                  onChange={() => setFormData({ ...formData, featured: true })}
                  className="sr-only"
                />
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="text-2xl font-bold">Premium</div>
                    <span className="bg-gradient-to-r from-primary to-secondary px-2 py-1 rounded text-xs font-bold">
                      FEATURED
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-secondary mb-2">
                    $200 SOL
                  </div>
                  <ul className="text-sm text-white/70 space-y-1 text-left">
                    <li>✓ 7 days featured</li>
                    <li>✓ Top placement</li>
                    <li>✓ User feedback</li>
                    <li>✓ Custom survey included</li>
                  </ul>
                </div>
              </label>
            </div>
          </div>

          {/* Submit */}
          <div className="bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 rounded-xl p-6 text-center">
            <div className="text-lg mb-2">Total Cost</div>
            <div className="text-4xl font-bold mb-4">${listingFee} SOL</div>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full md:w-auto py-4 px-12 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Processing...' : 'Submit Project & Pay'}
            </button>
            <p className="text-sm text-white/50 mt-4">
              Payment will be processed via x402 with your connected wallet
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

