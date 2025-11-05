# BoredFi - Get Paid to Research Crypto

**The trencher town square. Learn, vote, earn.**

An incentivized DeFi intelligence platform where users earn crypto for researching projects, voting on sentiment, and completing surveys - all powered by x402 micropayments on Solana.

## 🎯 Features

- **Active Browsing Rewards**: Earn USDC per second while browsing projects
- **Pump.fun Live Feed**: Vote on new tokens (Yes/No) and earn per vote
- **Surveys**: Complete project surveys and earn instant rewards
- **Project Listings**: Projects pay to list and gather user sentiment
- **Multi-Token Payments**: Get paid in USDC or project-specific tokens
- **AI Data Intelligence**: All activity exported to Bonfires AI for queryable insights
- **Real-time Settlements**: x402-powered instant micropayments

## 🏗️ Tech Stack

### Frontend
- Next.js 14 (React)
- TypeScript
- Solana Wallet Adapter (Phantom integration)
- TailwindCSS (mobile-first design)
- Socket.io-client (real-time updates)

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL (user data, projects, activities)
- Redis (real-time activity tracking)
- Socket.io (real-time connections)
- x402 SDK (micropayments)

### APIs & Services
- PumpPortal API (pump.fun data)
- Solana Web3.js
- Bonfires AI (data export & intelligence)

## 📁 Project Structure

```
boredfi/
├── frontend/          # Next.js React app
├── backend/           # Node.js Express API
├── database/          # SQL schemas and migrations
└── docs/              # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis
- Solana wallet (Phantom)

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

## 💰 Revenue Streams

1. Project listings ($50-200 SOL per listing)
2. Platform fee (10% of payments processed)
3. Data sales (Bonfires query access)
4. Premium features (coming soon)

## 🎮 User Flow

1. Connect Phantom wallet
2. Browse projects → earn $0.0001/second
3. Vote on pump.fun tokens → earn $0.001/vote
4. Complete surveys → earn $0.10-$0.50
5. Withdraw to wallet anytime

## 🔒 Security

- No custody of user funds
- x402 trustless payments
- Activity fraud detection
- Rate limiting per wallet

## 📊 Hackathon Demo

Built for the x402 + Solana + Phantom Cash hackathon.

**Tracks**: 
- Track 2: x402 API Integration (micropayments)
- Track 5: x402 Agent Application (Bonfires AI)

## 🤝 Contributing

This is a hackathon project. Post-hackathon, we'll open for contributions.

## 📜 License

MIT

---

**Made with 🔥 by the BoredFi team**

