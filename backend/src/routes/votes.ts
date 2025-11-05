import express from 'express';
import { query } from '../db';
import { checkRateLimit } from '../db/redis';
import { queueInstantPayment } from '../services/paymentProcessor';
import { PAYMENT_RATES, RATE_LIMITS } from '../config/constants';

const router = express.Router();

// Submit a sentiment vote
router.post('/submit', async (req, res) => {
  try {
    const { walletAddress, tokenAddress, tokenName, vote } = req.body;

    if (!walletAddress || !tokenAddress || !vote) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['yes', 'no'].includes(vote.toLowerCase())) {
      return res.status(400).json({ error: 'Vote must be yes or no' });
    }

    // Get user
    const userResult = await query(
      'SELECT id FROM users WHERE wallet_address = $1',
      [walletAddress]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userId = userResult.rows[0].id;

    // Check rate limit
    const allowed = await checkRateLimit(
      userId,
      'vote',
      RATE_LIMITS.VOTES_PER_HOUR,
      3600000
    );

    if (!allowed) {
      return res.status(429).json({ error: 'Too many votes. Please try again later.' });
    }

    // Check if already voted on this token
    const existingVote = await query(
      'SELECT id FROM sentiment_votes WHERE user_id = $1 AND token_address = $2',
      [userId, tokenAddress]
    );

    if (existingVote.rows.length > 0) {
      return res.status(400).json({ error: 'Already voted on this token' });
    }

    // Record vote
    const voteResult = await query(
      `INSERT INTO sentiment_votes (user_id, token_address, token_name, vote, reward_paid) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id`,
      [userId, tokenAddress, tokenName, vote.toLowerCase(), PAYMENT_RATES.VOTE_REWARD]
    );

    // Process instant payment
    try {
      const signature = await queueInstantPayment(
        userId,
        walletAddress,
        PAYMENT_RATES.VOTE_REWARD,
        'vote'
      );

      res.json({
        success: true,
        voteId: voteResult.rows[0].id,
        reward: PAYMENT_RATES.VOTE_REWARD,
        transactionSignature: signature,
      });
    } catch (paymentError) {
      console.error('Payment failed:', paymentError);
      // Vote recorded but payment failed
      res.json({
        success: true,
        voteId: voteResult.rows[0].id,
        reward: PAYMENT_RATES.VOTE_REWARD,
        paymentPending: true,
      });
    }
  } catch (error) {
    console.error('Error submitting vote:', error);
    res.status(500).json({ error: 'Failed to submit vote' });
  }
});

// Get sentiment stats for a token
router.get('/sentiment/:tokenAddress', async (req, res) => {
  try {
    const { tokenAddress } = req.params;

    const result = await query(
      `SELECT 
        token_name,
        vote,
        COUNT(*) as count,
        COUNT(*) * 100.0 / SUM(COUNT(*)) OVER () as percentage
      FROM sentiment_votes
      WHERE token_address = $1
      GROUP BY token_name, vote`,
      [tokenAddress]
    );

    const stats = {
      tokenAddress,
      tokenName: result.rows[0]?.token_name || 'Unknown',
      totalVotes: result.rows.reduce((sum, row) => sum + parseInt(row.count), 0),
      yesVotes: result.rows.find(r => r.vote === 'yes')?.count || 0,
      noVotes: result.rows.find(r => r.vote === 'no')?.count || 0,
      yesPercentage: parseFloat(result.rows.find(r => r.vote === 'yes')?.percentage || '0'),
      noPercentage: parseFloat(result.rows.find(r => r.vote === 'no')?.percentage || '0'),
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching sentiment:', error);
    res.status(500).json({ error: 'Failed to fetch sentiment' });
  }
});

// Get recent votes
router.get('/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;

    const result = await query(
      `SELECT 
        sv.token_address,
        sv.token_name,
        sv.vote,
        sv.voted_at,
        COUNT(*) OVER (PARTITION BY sv.token_address) as total_votes
      FROM sentiment_votes sv
      ORDER BY sv.voted_at DESC
      LIMIT $1`,
      [limit]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching recent votes:', error);
    res.status(500).json({ error: 'Failed to fetch votes' });
  }
});

export default router;

