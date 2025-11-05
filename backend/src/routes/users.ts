import express from 'express';
import { query } from '../db';

const router = express.Router();

// Get user profile
router.get('/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;

    const result = await query(
      `SELECT 
        u.*,
        COUNT(DISTINCT s.id) as total_sessions,
        COUNT(DISTINCT sr.id) as surveys_completed,
        COUNT(DISTINCT sv.id) as votes_cast
      FROM users u
      LEFT JOIN sessions s ON s.user_id = u.id
      LEFT JOIN survey_responses sr ON sr.user_id = u.id
      LEFT JOIN sentiment_votes sv ON sv.user_id = u.id
      WHERE u.wallet_address = $1
      GROUP BY u.id`,
      [walletAddress]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Get user activity history
router.get('/:walletAddress/activity', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;

    const userResult = await query(
      'SELECT id FROM users WHERE wallet_address = $1',
      [walletAddress]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userId = userResult.rows[0].id;

    const result = await query(
      `SELECT * FROM activities 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2`,
      [userId, limit]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching activity:', error);
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

// Get user payments
router.get('/:walletAddress/payments', async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;

    const userResult = await query(
      'SELECT id FROM users WHERE wallet_address = $1',
      [walletAddress]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userId = userResult.rows[0].id;

    const result = await query(
      `SELECT * FROM payments 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2`,
      [userId, limit]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

export default router;

