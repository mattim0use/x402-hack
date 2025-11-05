import { query } from '../db';
import redis from '../db/redis';
import { PAYMENT_SETTINGS, SOLANA } from '../config/constants';
import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import { sendX402Payment, sendMockX402Payment, canUseRealPayments } from './x402Client';

// This is a simplified x402 payment processor
// In production, you'd use the actual x402 SDK

interface PendingPayment {
  userId: string;
  walletAddress: string;
  amount: number;
  tokenAddress: string;
  paymentType: string;
}

const pendingPayments: Map<string, PendingPayment> = new Map();

export const startPaymentProcessor = () => {
  console.log('💰 Payment processor started');

  // Process payments every minute
  setInterval(async () => {
    await processBatchPayments();
  }, PAYMENT_SETTINGS.BATCH_INTERVAL);
};

const processBatchPayments = async () => {
  try {
    // Get all users with pending earnings
    const result = await query(`
      SELECT 
        s.user_id,
        u.wallet_address,
        SUM(a.earnings) as total_earnings
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      JOIN activities a ON a.user_id = s.user_id
      WHERE s.is_active = true
        AND a.created_at >= s.start_time
        AND NOT EXISTS (
          SELECT 1 FROM payments p 
          WHERE p.user_id = s.user_id 
            AND p.created_at >= s.start_time
            AND p.status = 'completed'
        )
      GROUP BY s.user_id, u.wallet_address
      HAVING SUM(a.earnings) >= $1
    `, [PAYMENT_SETTINGS.MIN_PAYOUT]);

    if (result.rows.length === 0) {
      console.log('No payments to process');
      return;
    }

    console.log(`Processing ${result.rows.length} payments...`);

    for (const row of result.rows) {
      const { user_id, wallet_address, total_earnings } = row;
      const amount = parseFloat(total_earnings);

      // Platform takes fee
      const platformFee = amount * PAYMENT_SETTINGS.PLATFORM_FEE;
      const netAmount = amount - platformFee;

      try {
        // Create payment record
        const paymentResult = await query(`
          INSERT INTO payments (
            user_id, 
            amount, 
            token_address, 
            payment_type, 
            status,
            metadata
          ) VALUES ($1, $2, $3, $4, $5, $6) 
          RETURNING id
        `, [
          user_id,
          netAmount,
          SOLANA.USDC_ADDRESS,
          'batch_settlement',
          'pending',
          JSON.stringify({ platformFee, grossAmount: amount })
        ]);

        const paymentId = paymentResult.rows[0].id;

        // Process actual payment via x402
        const signature = await sendX402PaymentInternal(wallet_address, netAmount, SOLANA.USDC_ADDRESS);

        // Update payment status
        await query(`
          UPDATE payments 
          SET status = 'completed', 
              transaction_signature = $1,
              completed_at = NOW()
          WHERE id = $2
        `, [signature, paymentId]);

        console.log(`✅ Paid ${netAmount} USDC to ${wallet_address} (tx: ${signature})`);
      } catch (error) {
        console.error(`❌ Failed to pay ${wallet_address}:`, error);
        
        // Mark payment as failed
        await query(`
          UPDATE payments 
          SET status = 'failed' 
          WHERE user_id = $1 AND status = 'pending'
        `, [user_id]);
      }
    }
  } catch (error) {
    console.error('Error processing batch payments:', error);
  }
};

const sendX402PaymentInternal = async (
  recipientWallet: string,
  amount: number,
  tokenAddress: string
): Promise<string> => {
  try {
    console.log(`🔄 Processing x402 payment: ${amount} USDC to ${recipientWallet}`);

    // Use real x402 payments if configured, otherwise mock
    const useReal = canUseRealPayments();
    
    if (useReal) {
      console.log('[💰] Using REAL on-chain payments (direct SPL transfer)');
      console.log('[💰] Note: x402 facilitators handle incoming payments (project listings)');
      console.log('[💰] User rewards use direct transfers for reliability');
      
      const result = await sendX402Payment({
        recipientAddress: recipientWallet,
        amount: amount,
        tokenMint: tokenAddress,
      });

      if (!result.success || !result.signature) {
        throw new Error(result.error || 'Payment failed');
      }

      return result.signature;
    } else {
      console.log('[🧪] Using MOCK payments (set PAYMENT_WALLET_PRIVATE_KEY for real payments)');
      const result = await sendMockX402Payment({
        recipientAddress: recipientWallet,
        amount: amount,
        tokenMint: tokenAddress,
      });

      if (!result.success || !result.signature) {
        throw new Error('Mock payment failed');
      }

      return result.signature;
    }
  } catch (error) {
    console.error('x402 payment failed:', error);
    throw error;
  }
};

// Queue a payment for a specific action (vote, survey, etc)
export const queueInstantPayment = async (
  userId: string,
  walletAddress: string,
  amount: number,
  paymentType: string,
  tokenAddress: string = SOLANA.USDC_ADDRESS
) => {
  try {
    console.log(`\n💰 ======= PAYMENT QUEUE =======`);
    console.log(`Type: ${paymentType}`);
    console.log(`Amount: ${amount} USDC`);
    console.log(`Recipient: ${walletAddress}`);
    console.log(`User ID: ${userId}`);
    console.log(`===============================\n`);

    // Create payment record
    const result = await query(`
      INSERT INTO payments (
        user_id, 
        amount, 
        token_address, 
        payment_type, 
        status
      ) VALUES ($1, $2, $3, $4, 'pending') 
      RETURNING id
    `, [userId, amount, tokenAddress, paymentType]);

    const paymentId = result.rows[0].id;

    // Send immediately for instant gratification
    const signature = await sendX402PaymentInternal(walletAddress, amount, tokenAddress);

    // Update status
    await query(`
      UPDATE payments 
      SET status = 'completed', 
          transaction_signature = $1,
          completed_at = NOW()
      WHERE id = $2
    `, [signature, paymentId]);

    console.log(`\n✅ ======= PAYMENT SUCCESS =======`);
    console.log(`Signature: ${signature}`);
    console.log(`Recipient should check their wallet!`);
    console.log(`==================================\n`);
    
    return signature;
  } catch (error) {
    console.error('\n❌ ======= PAYMENT FAILED =======');
    console.error('Error:', error);
    console.error('=================================\n');
    throw error;
  }
};

