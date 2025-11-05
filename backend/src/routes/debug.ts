import express from 'express';
import { canUseRealPayments } from '../services/x402Client';
import { Keypair } from '@solana/web3.js';
import bs58 from 'bs58';

const router = express.Router();

// Debug endpoint to check payment configuration
router.get('/payment-config', async (req, res) => {
  try {
    const isRealPayments = canUseRealPayments();
    
    let paymentWalletAddress = null;
    if (process.env.PAYMENT_WALLET_PRIVATE_KEY) {
      try {
        const secretKey = bs58.decode(process.env.PAYMENT_WALLET_PRIVATE_KEY);
        const keypair = Keypair.fromSecretKey(secretKey);
        paymentWalletAddress = keypair.publicKey.toString();
      } catch (e) {
        paymentWalletAddress = 'Invalid private key format';
      }
    }

    res.json({
      realPaymentsEnabled: isRealPayments,
      paymentWalletAddress: paymentWalletAddress,
      facilitatorUrl: process.env.X402_FACILITATOR_URL || 'Not set',
      solanaNetwork: process.env.SOLANA_NETWORK || 'Not set',
      solanaRpc: process.env.SOLANA_RPC_URL || 'Not set',
      warning: isRealPayments 
        ? '✅ Real payments enabled' 
        : '⚠️ Mock payments only (PAYMENT_WALLET_PRIVATE_KEY not set)',
    });
  } catch (error) {
    console.error('Error checking payment config:', error);
    res.status(500).json({ error: 'Failed to check config' });
  }
});

export default router;

