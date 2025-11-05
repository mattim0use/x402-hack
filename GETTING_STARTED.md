# Getting Started with BoredFi

Welcome! This guide will get you up and running in ~15 minutes.

## What You're Building

BoredFi is an incentivized crypto research platform where users earn USDC for:
- Browsing project listings ($0.0001/second)
- Voting on pump.fun tokens ($0.001/vote)
- Completing surveys ($0.25+ per survey)

All powered by **x402 micropayments** on **Solana**.

## Prerequisites

Install these first:

```bash
# Node.js 18+
node --version  # Should be v18 or higher

# PostgreSQL
psql --version  # Should be 14+

# Redis
redis-cli --version  # Any recent version

# Phantom Wallet
# Install browser extension from phantom.app
```

## Installation (5 minutes)

### 1. Clone and Install Dependencies

```bash
# Navigate to your workspace
cd x402-hack

# Install backend
cd backend
npm install

# Install frontend
cd ../frontend
npm install
```

### 2. Set Up Database

```bash
# Create database
createdb boredfi

# Run schema
cd ..
psql boredfi < database/schema.sql
```

### 3. Configure Environment

**Backend:**
```bash
cd backend
cp .env.example .env

# Edit .env with your settings
# At minimum, set:
# - DATABASE_URL=postgresql://localhost/boredfi
# - REDIS_URL=redis://localhost:6379
```

**Frontend:**
```bash
cd ../frontend
cp .env.example .env.local

# Edit .env.local with:
# - NEXT_PUBLIC_API_URL=http://localhost:3001
# - NEXT_PUBLIC_WS_URL=http://localhost:3001
```

## Running the App (2 minutes)

Open 3 terminals:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev

# Should see:
# 🚀 BoredFi backend running on port 3001
# 📡 WebSocket server ready
# 💰 Payment processor started
# 🤖 Bonfires exporter started
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev

# Should see:
# ▲ Next.js 14.2.0
# - Local: http://localhost:3000
```

**Terminal 3 - Redis:**
```bash
redis-server

# Or if installed via brew:
# brew services start redis
```

## Test It Out (3 minutes)

1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Approve Phantom connection
4. You should see:
   - Dashboard with action cards
   - Earnings counter in top-right
   - Navigation menu

5. Click "Browse Projects"
   - Watch earnings counter tick up
   - Click on a project
   - See +$0.0001 earnings notification

6. Click "Pump.fun Feed"
   - Vote YES or NO on a token
   - See +$0.001 earnings

## Project Structure

```
boredfi/
├── frontend/           # Next.js app
│   ├── app/           # Pages (Next.js 14 app router)
│   ├── components/    # React components
│   └── hooks/         # Custom hooks
├── backend/           # Node.js API
│   ├── src/
│   │   ├── routes/    # API endpoints
│   │   ├── services/  # Business logic
│   │   └── db/        # Database & Redis
├── database/          # SQL schemas
└── docs/              # Documentation
```

## Key Files to Know

### Frontend
- `app/page.tsx` - Home/dashboard
- `components/providers/WalletProvider.tsx` - Phantom integration
- `components/providers/SocketProvider.tsx` - Real-time connection
- `hooks/useActivityTracker.ts` - Earnings tracker

### Backend
- `src/index.ts` - Main server
- `src/services/socket.ts` - WebSocket handlers
- `src/services/paymentProcessor.ts` - x402 payments
- `src/services/bonfiresExporter.ts` - AI data export
- `src/services/pumpPortal.ts` - Pump.fun integration

## Common Issues

### "Cannot connect to database"
```bash
# Check PostgreSQL is running
pg_isready

# Create database if missing
createdb boredfi

# Re-run schema
psql boredfi < database/schema.sql
```

### "Redis connection failed"
```bash
# Start Redis
redis-server

# Or via brew
brew services start redis
```

### "Wallet not connecting"
- Install Phantom extension
- Refresh page
- Switch to devnet in Phantom settings (for testing)

### "Earnings not updating"
- Open browser console (F12)
- Check for WebSocket connection logs
- Verify backend is running
- Check NEXT_PUBLIC_WS_URL matches backend port

## Next Steps

### For Development

1. **Seed Sample Data:**
   - Add mock projects via `/submit` page
   - Or insert directly into database

2. **Configure Bonfires:**
   - Get API key from Bonfires
   - Add to backend/.env
   - Watch logs for data exports

3. **Test Payments:**
   - See `backend/src/services/paymentProcessor.ts`
   - Implement real x402 facilitator calls
   - Test with devnet USDC

### For Demo

1. **Seed Demo Data:**
   ```sql
   -- Add featured projects
   INSERT INTO projects (name, ticker, description, ...)
   VALUES ('Demo Token', 'DEMO', 'A sample project', ...);
   ```

2. **Test Full Flow:**
   - Connect wallet
   - Browse projects (30 seconds)
   - Vote on 5 tokens
   - Complete a survey
   - Check earnings

3. **Prepare Presentation:**
   - See `docs/DEMO.md` for script
   - Practice 5-minute walkthrough
   - Prepare for questions

## Resources

- **x402 Docs:** https://x402.gitbook.io/x402
- **PumpPortal API:** https://pumpportal.fun/
- **Solana Docs:** https://docs.solana.com
- **Phantom Docs:** https://docs.phantom.app

## Getting Help

- Check `docs/SETUP.md` for detailed setup
- Review `docs/DEMO.md` for demo script
- Open an issue on GitHub
- Ask in Discord

---

**You're ready to go!** Start with browsing the app locally, then customize and build new features.

Good luck! 🚀

