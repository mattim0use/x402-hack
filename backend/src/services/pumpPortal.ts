import axios from 'axios';

const PUMPPORTAL_API_URL = process.env.PUMPPORTAL_API_URL || 'https://pumpportal.fun/api';

export interface PumpFunToken {
  mint: string;
  name: string;
  symbol: string;
  description?: string;
  image?: string;
  twitter?: string;
  telegram?: string;
  website?: string;
  created_timestamp: number;
  raydium_pool?: string;
  market_cap?: number;
  usd_market_cap?: number;
  bonding_curve?: string;
  associated_bonding_curve?: string;
  creator?: string;
  price?: number;
  price_change_24h?: number;
  volume_24h?: number;
}

/**
 * Fetch latest tokens from Pump.fun via PumpPortal API
 */
export const getLatestTokens = async (limit: number = 50): Promise<PumpFunToken[]> => {
  try {
    // PumpPortal API endpoint for latest tokens
    const response = await axios.get(`${PUMPPORTAL_API_URL}/tokens/latest`, {
      params: { limit },
      timeout: 10000,
    });

    return response.data;
  } catch (error) {
    console.error('Error fetching latest tokens:', error);
    
    // Return mock data for development if API fails
    return getMockTokens();
  }
};

/**
 * Fetch specific token data
 */
export const getTokenData = async (mintAddress: string): Promise<PumpFunToken | null> => {
  try {
    const response = await axios.get(`${PUMPPORTAL_API_URL}/tokens/${mintAddress}`, {
      timeout: 5000,
    });

    return response.data;
  } catch (error) {
    console.error(`Error fetching token ${mintAddress}:`, error);
    return null;
  }
};

/**
 * Get trending tokens
 */
export const getTrendingTokens = async (): Promise<PumpFunToken[]> => {
  try {
    const response = await axios.get(`${PUMPPORTAL_API_URL}/tokens/trending`, {
      timeout: 10000,
    });

    return response.data;
  } catch (error) {
    console.error('Error fetching trending tokens:', error);
    return getMockTokens();
  }
};

/**
 * Mock tokens for development/testing
 */
const getMockTokens = (): PumpFunToken[] => {
  return [
    {
      mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
      name: 'Bonk',
      symbol: 'BONK',
      description: 'The first Solana dog coin for the people',
      image: 'https://arweave.net/hQiPZOsRZXGXBJd_82PhVdlM_hACsT_q6wqwf5cSY7I',
      created_timestamp: Date.now() - 3600000,
      market_cap: 1500000,
      price: 0.000015,
    },
    {
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      name: 'Sample Token 1',
      symbol: 'SAMPLE1',
      description: 'A sample token for testing',
      created_timestamp: Date.now() - 7200000,
      market_cap: 250000,
      price: 0.0025,
    },
    {
      mint: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs',
      name: 'Sample Token 2',
      symbol: 'SAMPLE2',
      description: 'Another sample token',
      created_timestamp: Date.now() - 1800000,
      market_cap: 500000,
      price: 0.005,
    },
  ];
};

/**
 * WebSocket connection for real-time token updates
 * (PumpPortal may support WebSocket, check their docs)
 */
export const subscribeToNewTokens = (callback: (token: PumpFunToken) => void) => {
  // TODO: Implement WebSocket subscription if PumpPortal supports it
  // For now, use polling as fallback
  
  setInterval(async () => {
    const tokens = await getLatestTokens(10);
    tokens.forEach(callback);
  }, 10000); // Poll every 10 seconds
};

