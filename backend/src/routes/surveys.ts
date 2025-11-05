import express from 'express';
import { query } from '../db';
import { checkRateLimit } from '../db/redis';
import { queueInstantPayment } from '../services/paymentProcessor';
import { RATE_LIMITS } from '../config/constants';

const router = express.Router();

// Get all active surveys
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT 
        s.*,
        p.name as project_name,
        p.ticker,
        p.logo_url
      FROM surveys s
      JOIN projects p ON p.id = s.project_id
      WHERE s.status = 'active'
        AND (s.max_responses IS NULL OR s.current_responses < s.max_responses)
      ORDER BY s.created_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching surveys:', error);
    res.status(500).json({ error: 'Failed to fetch surveys' });
  }
});

// Submit survey response
router.post('/:surveyId/respond', async (req, res) => {
  try {
    const { surveyId } = req.params;
    const { walletAddress, responses } = req.body;

    if (!walletAddress || !responses) {
      return res.status(400).json({ error: 'Missing required fields' });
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
      'survey',
      RATE_LIMITS.SURVEYS_PER_DAY,
      86400000
    );

    if (!allowed) {
      return res.status(429).json({ error: 'Survey limit reached for today' });
    }

    // Check if already responded
    const existing = await query(
      'SELECT id FROM survey_responses WHERE survey_id = $1 AND user_id = $2',
      [surveyId, userId]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Already completed this survey' });
    }

    // Get survey details
    const surveyResult = await query(
      'SELECT reward, payment_token FROM surveys WHERE id = $1 AND status = $2',
      [surveyId, 'active']
    );

    if (surveyResult.rows.length === 0) {
      return res.status(404).json({ error: 'Survey not found or closed' });
    }

    const survey = surveyResult.rows[0];
    const reward = parseFloat(survey.reward);

    // Record response
    const responseResult = await query(
      `INSERT INTO survey_responses (survey_id, user_id, responses, reward_paid)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [surveyId, userId, JSON.stringify(responses), reward]
    );

    // Update survey count
    await query(
      'UPDATE surveys SET current_responses = current_responses + 1 WHERE id = $1',
      [surveyId]
    );

    // Process payment
    try {
      const signature = await queueInstantPayment(
        userId,
        walletAddress,
        reward,
        'survey',
        survey.payment_token
      );

      res.json({
        success: true,
        responseId: responseResult.rows[0].id,
        reward,
        transactionSignature: signature,
      });
    } catch (paymentError) {
      console.error('Payment failed:', paymentError);
      res.json({
        success: true,
        responseId: responseResult.rows[0].id,
        reward,
        paymentPending: true,
      });
    }
  } catch (error) {
    console.error('Error submitting survey response:', error);
    res.status(500).json({ error: 'Failed to submit response' });
  }
});

export default router;

