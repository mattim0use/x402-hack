# PayAI Facilitator Setup

## ✅ What You Need in `backend/.env`

```bash
# === PayAI x402 Facilitator ===
X402_FACILITATOR_URL=https://facilitator.payai.network
PAYMENT_WALLET_PRIVATE_KEY=your_base58_private_key_here

# === Solana Configuration ===
SOLANA_NETWORK=mainnet  # or 'devnet' for testing
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Or use a faster RPC:
# SOLANA_RPC_URL=https://solana-mainnet.rpc.extrnode.com
```

---

## 🎯 PayAI Facilitator Features

According to [PayAI docs](https://facilitator.payai.network):

✅ **Solana-first** - Built specifically for Solana  
✅ **No API keys** - Just plug and play  
✅ **Gasless** - Facilitator covers network fees  
✅ **Multi-token** - Supports SPL tokens & Token-2022  
✅ **Free tier** - 100,000 settlements/month  

---

## 📋 Complete Setup Steps

### 1. Add to `backend/.env`:

```bash
# PayAI Facilitator
X402_FACILITATOR_URL=https://facilitator.payai.network

# Your funded Solana wallet (the one with $0.50 USDC)
PAYMENT_WALLET_PRIVATE_KEY=your_base58_private_key

# Network (use mainnet since you have real USDC)
SOLANA_NETWORK=mainnet
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

### 2. Restart Backend:

```bash
cd backend
npm run dev
```

### 3. Look for These Logs:

```
✅ Connected to PumpPortal WebSocket
[x402] 💳 Using REAL x402 payments
[x402] Payer wallet: YourWalletAddress
```

### 4. Test a Payment:

- Go to `/pumpfun` page
- Vote on a token
- Check logs for:
  ```
  [x402] Initiating payment: 0.001 USDC to <wallet>
  [x402] Facilitator response: {...}
  [x402] Transaction sent: <signature>
  [x402] View on explorer: https://solscan.io/tx/<signature>
  [x402] ✅ Payment confirmed
  ```

---

## 🔍 How PayAI Works

```
Your App
  ↓
POST /settle to PayAI Facilitator
  ↓
Facilitator creates Solana transaction
  ↓
Your wallet signs transaction
  ↓
Sent to Solana network
  ↓
User receives USDC (2-3 seconds)
```

**Key difference from generic facilitators:**
- PayAI is **Solana-native** (not an EVM port)
- Uses `/settle` endpoint directly
- Supports Solana devnet & mainnet
- No network fees passed to you

---

## 💰 Cost Breakdown

With your **$0.50 USDC**:

| Action | Cost | You Can Do |
|--------|------|-----------|
| Vote | $0.001 | 500 votes |
| Survey | $0.25 | 2 surveys |
| Browsing | $0.0001/sec | ~83 minutes |

Plus **0.00895 SOL** for transaction fees = **~178 transactions**

**Plenty for a full demo!** 🎉

---

## 🧪 Testing Before Demo

### Quick Test:
1. Make sure backend logs show real payments enabled
2. Vote on ONE token
3. Check the Solscan link in logs
4. Verify payment went through
5. Check your wallet balance decreased

### If It Works:
✅ You're ready for the demo!  
✅ Real x402 payments on Solana!  
✅ Can show live blockchain transactions!

### If It Fails:
- Check wallet has enough SOL for fees
- Check wallet has USDC
- Try devnet first: `SOLANA_NETWORK=devnet`
- Fall back to mock payments for demo

---

## 🎬 Demo Strategy

### Recommended Approach:

**Before Demo:**
- Test ONE real payment
- Verify it works
- Screenshot the Solscan transaction

**During Demo:**
- Use **mock payments** (safer, faster)
- Show the screenshot of real transaction
- Explain: "We tested with real x402 payments via PayAI facilitator"

**If Judges Ask:**
- Uncomment `PAYMENT_WALLET_PRIVATE_KEY` 
- Restart backend
- Do a live payment
- Show on Solscan

**Why this approach?**
- ✅ Demo won't fail due to network issues
- ✅ Won't run out of funds mid-demo
- ✅ Still have proof of real payments
- ✅ Can do live demo if needed

---

## 📊 What to Tell Judges

> "We've integrated PayAI's x402 facilitator, which is specifically built for Solana. The facilitator handles transaction creation and fee abstraction, allowing us to send micropayments in USDC with just a simple API call. We've tested it successfully on mainnet [show screenshot], but for demo stability we're running in development mode."

Then show them `backend/src/services/x402Client.ts` to prove the integration is real.

---

## ✅ Final Checklist

- [x] PayAI facilitator URL configured
- [x] Code updated for PayAI `/settle` endpoint
- [x] Wallet with $0.50 USDC ready
- [ ] Test ONE real payment before demo
- [ ] Screenshot the Solscan transaction
- [ ] Decide: real or mock for demo?

---

## 🆘 Troubleshooting

### "Transaction failed"
```bash
# Check balances
solana balance <your_wallet_address>
spl-token balance EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v --owner <your_wallet_address>
```

### "Insufficient funds"
- Need at least 0.000005 SOL per transaction
- Need USDC for the payment amount

### "Network timeout"
- RPC might be slow
- Try: `SOLANA_RPC_URL=https://solana-mainnet.rpc.extrnode.com`

### "Facilitator error"
- Check your request format matches PayAI docs
- Verify wallet address is valid
- Try devnet first

---

**You're all set!** 🚀

Test one payment, then you'll have a working x402 integration on Solana!

