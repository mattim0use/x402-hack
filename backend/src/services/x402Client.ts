import axios from 'axios';
import { 
  Connection, 
  PublicKey, 
  Transaction, 
  Keypair,
  SystemProgram,
  sendAndConfirmTransaction,
} from '@solana/web3.js';
import {
  getAssociatedTokenAddress,
  createTransferInstruction,
  createAssociatedTokenAccountInstruction,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import bs58 from 'bs58';

// x402 Facilitator configuration
const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || 'https://facilitator.payai.network';
const SOLANA_RPC_URL = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';

interface PaymentRequest {
  recipientAddress: string;
  amount: number; // in USDC (e.g., 0.001 for $0.001)
  tokenMint?: string; // defaults to USDC
}

interface PaymentResponse {
  success: boolean;
  signature?: string;
  error?: string;
}

/**
 * Send payment via x402 protocol
 */
export const sendX402Payment = async (
  request: PaymentRequest
): Promise<PaymentResponse> => {
  try {
    const { recipientAddress, amount, tokenMint } = request;
    
    // USDC has 6 decimals
    const USDC_DECIMALS = 6;
    const USDC_MINT = tokenMint || 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
    
    // Convert amount to smallest unit (e.g., 0.001 USDC = 1000 micro-USDC)
    const amountInSmallestUnit = Math.floor(amount * Math.pow(10, USDC_DECIMALS));
    
    console.log(`[Payment] Initiating: ${amount} USDC to ${recipientAddress.slice(0, 8)}...`);
    console.log(`[Payment] Amount in smallest unit: ${amountInSmallestUnit}`);

    // Get wallet keypair from environment
    const payerPrivateKey = process.env.PAYMENT_WALLET_PRIVATE_KEY;
    if (!payerPrivateKey) {
      throw new Error('PAYMENT_WALLET_PRIVATE_KEY not set in environment');
    }

    // Parse private key (can be base58 or array format)
    let keypair: Keypair;
    try {
      const secretKey = bs58.decode(payerPrivateKey);
      keypair = Keypair.fromSecretKey(secretKey);
    } catch (e) {
      // Try parsing as JSON array
      const secretKeyArray = JSON.parse(payerPrivateKey);
      keypair = Keypair.fromSecretKey(Uint8Array.from(secretKeyArray));
    }

    console.log(`[Payment] Payer wallet: ${keypair.publicKey.toString()}`);

    // Create Solana connection
    const connection = new Connection(SOLANA_RPC_URL, 'confirmed');

    // Direct SPL token transfer for user payouts
    // (x402 facilitators are designed for client->merchant, not merchant->user)
    const recipientPubkey = new PublicKey(recipientAddress);
    const usdcMint = new PublicKey(USDC_MINT);

    // Get token accounts
    const fromTokenAccount = await getAssociatedTokenAddress(
      usdcMint,
      keypair.publicKey
    );

    const toTokenAccount = await getAssociatedTokenAddress(
      usdcMint,
      recipientPubkey
    );

    console.log(`[Payment] From: ${fromTokenAccount.toString().slice(0, 8)}...`);
    console.log(`[Payment] To: ${toTokenAccount.toString().slice(0, 8)}...`);

    // Check if recipient token account exists
    const recipientAccountInfo = await connection.getAccountInfo(toTokenAccount);
    
    const transaction = new Transaction();

    // If recipient doesn't have a USDC account, create it
    if (!recipientAccountInfo) {
      console.log(`[Payment] Creating USDC account for recipient...`);
      transaction.add(
        createAssociatedTokenAccountInstruction(
          keypair.publicKey,
          toTokenAccount,
          recipientPubkey,
          usdcMint
        )
      );
    }

    // Add transfer instruction
    transaction.add(
      createTransferInstruction(
        fromTokenAccount,
        toTokenAccount,
        keypair.publicKey,
        amountInSmallestUnit,
        [],
        TOKEN_PROGRAM_ID
      )
    );

    console.log(`[Payment] Sending ${amountInSmallestUnit} micro-USDC (${amount} USDC)...`);

    // Send and confirm transaction
    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [keypair],
      {
        commitment: 'confirmed',
        skipPreflight: false,
      }
    );

    console.log(`[Payment] ✅ Transaction confirmed: ${signature}`);
    console.log(`[Payment] 🔗 View on Solscan: https://solscan.io/tx/${signature}`);

    return {
      success: true,
      signature,
    };

  } catch (error: any) {
    console.error('[Payment] ❌ Failed:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * For development: Mock payment (use when PAYMENT_WALLET_PRIVATE_KEY is not set)
 */
export const sendMockX402Payment = async (
  request: PaymentRequest
): Promise<PaymentResponse> => {
  console.log(`[x402] 🧪 MOCK Payment: ${request.amount} USDC to ${request.recipientAddress}`);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const mockSignature = `mock_tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  return {
    success: true,
    signature: mockSignature,
  };
};

/**
 * Check if we should use real or mock payments
 */
export const canUseRealPayments = (): boolean => {
  return !!process.env.PAYMENT_WALLET_PRIVATE_KEY;
};

