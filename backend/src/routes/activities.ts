import express from 'express';
import { getLatestTokens, getTrendingTokens, getTokenData } from '../services/pumpPortal';
import { getRecentTokens } from '../services/pumpPortalWebSocket';

const router = express.Router();

// Get latest pump.fun tokens (from WebSocket real-time data)
router.get('/pumpfun/latest', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    
    // Get tokens from WebSocket stream (real-time!)
    const tokens = getRecentTokens(limit);
    
    // If we have real-time tokens, use those
    if (tokens.length > 0) {
      console.log(`📡 Serving ${tokens.length} real-time tokens from WebSocket`);
      res.json(tokens);
    } else {
      // Fallback to HTTP API if WebSocket hasn't received data yet
      console.log('⏳ No WebSocket data yet, falling back to HTTP API');
      const fallbackTokens = await getLatestTokens(limit);
      res.json(fallbackTokens);
    }
  } catch (error) {
    console.error('Error fetching latest tokens:', error);
    res.status(500).json({ error: 'Failed to fetch tokens' });
  }
});

// Get trending pump.fun tokens
router.get('/pumpfun/trending', async (req, res) => {
  try {
    const tokens = await getTrendingTokens();
    res.json(tokens);
  } catch (error) {
    console.error('Error fetching trending tokens:', error);
    res.status(500).json({ error: 'Failed to fetch tokens' });
  }
});

// Get specific token data
router.get('/pumpfun/token/:mintAddress', async (req, res) => {
  try {
    const { mintAddress } = req.params;
    const token = await getTokenData(mintAddress);
    
    if (!token) {
      return res.status(404).json({ error: 'Token not found' });
    }
    
    res.json(token);
  } catch (error) {
    console.error('Error fetching token:', error);
    res.status(500).json({ error: 'Failed to fetch token' });
  }
});

export default router;

