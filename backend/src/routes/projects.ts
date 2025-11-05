import express from 'express';
import { query } from '../db';
import { SOLANA } from '../config/constants';

const router = express.Router();

// Get all active projects
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT 
        p.*,
        COUNT(DISTINCT a.user_id) as unique_viewers
      FROM projects p
      LEFT JOIN activities a ON a.project_id = p.id
      WHERE p.status = 'active' AND (p.expires_at IS NULL OR p.expires_at > NOW())
      GROUP BY p.id
      ORDER BY p.featured DESC, p.created_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get single project
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT 
        p.*,
        COUNT(DISTINCT a.user_id) as unique_viewers,
        AVG(a.duration_seconds) as avg_view_duration
      FROM projects p
      LEFT JOIN activities a ON a.project_id = p.id
      WHERE p.id = $1
      GROUP BY p.id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// Submit a project listing
router.post('/submit', async (req, res) => {
  try {
    const {
      name,
      ticker,
      description,
      websiteUrl,
      tokenAddress,
      logoUrl,
      listingFee,
      paymentToken,
      payInProjectToken,
      rewardPerView,
      featured,
      walletAddress,
      transactionSignature,
    } = req.body;

    // Validate required fields
    if (!name || !ticker || !listingFee || !walletAddress || !transactionSignature) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Calculate expiration (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Create project
    const projectResult = await query(
      `INSERT INTO projects (
        name, ticker, description, website_url, token_address, logo_url,
        listing_fee, payment_token, pay_in_project_token, reward_per_view,
        featured, expires_at, created_by, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'active')
      RETURNING *`,
      [
        name,
        ticker,
        description,
        websiteUrl,
        tokenAddress,
        logoUrl,
        listingFee,
        paymentToken || SOLANA.USDC_ADDRESS,
        payInProjectToken || false,
        rewardPerView || 0.0001,
        featured || false,
        expiresAt,
        walletAddress,
      ]
    );

    // Record listing payment
    await query(
      `INSERT INTO listing_payments (
        project_id, payer_wallet, amount, token_address, transaction_signature, status
      ) VALUES ($1, $2, $3, $4, $5, 'completed')`,
      [
        projectResult.rows[0].id,
        walletAddress,
        listingFee,
        paymentToken || SOLANA.USDC_ADDRESS,
        transactionSignature,
      ]
    );

    res.json({
      success: true,
      project: projectResult.rows[0],
    });
  } catch (error) {
    console.error('Error submitting project:', error);
    res.status(500).json({ error: 'Failed to submit project' });
  }
});

// Get project surveys
router.get('/:id/surveys', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT * FROM surveys 
       WHERE project_id = $1 AND status = 'active'
       AND (max_responses IS NULL OR current_responses < max_responses)
       ORDER BY created_at DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching surveys:', error);
    res.status(500).json({ error: 'Failed to fetch surveys' });
  }
});

export default router;

