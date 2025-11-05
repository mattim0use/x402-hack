# BoredFi Demo Script

## Hackathon Demo (5-10 minutes)

### 1. Introduction (30 seconds)

> "BoredFi solves a fundamental problem in crypto: how do you incentivize users to research projects without forcing them to sign up or provide personal information?
>
> We built an incentivized intelligence platform where users earn crypto for browsing projects, voting on sentiment, and completing surveys - all powered by x402 micropayments on Solana."

### 2. Landing Page (30 seconds)

**Show:**
- Clean, modern landing page
- Three value props: Earn, Vote, Survey
- Real-time stats
- Connect Phantom wallet button

**Say:**
> "No signups, no forms. Just connect your Phantom wallet and start earning."

**Action:** Click "Connect Wallet"

### 3. Browse Projects (2 minutes)

**Show:**
- Projects grid with featured badges
- Real-time earnings counter in top-right
- Click on a project to view details

**Say:**
> "Watch the earnings counter in the top right. It's updating in real-time - earning $0.0001 per second just for browsing.
>
> Projects pay to list here, and users get a share of that. When I click on a project, I instantly earn a reward.
>
> This is powered by x402 micropayments - something impossible with traditional payment rails."

**Action:**
- Browse for 10-15 seconds
- Click on a project
- Show the +$0.0001 earning notification
- Check Phantom wallet (optional: show transaction)

### 4. Pump.fun Sentiment Voting (2 minutes)

**Show:**
- Live feed of new pump.fun tokens
- Tinder-style Yes/No voting interface
- Vote counter and session earnings

**Say:**
> "This is our Pump.fun sentiment feed. New tokens appear here in real-time via PumpPortal API.
>
> Users vote bullish or bearish, earning $0.001 per vote. Projects get valuable market sentiment data.
>
> Watch what happens when I vote..."

**Action:**
- Vote YES on a token
- Show instant payment notification
- Vote NO on next token
- Show updated earnings counter

### 5. Surveys (1 minute)

**Show:**
- Survey list with rewards
- Take a quick survey (if time permits)

**Say:**
> "Projects can post surveys to gather deeper insights. Users earn $0.25-$0.50 per completed survey.
>
> All payments are instant, settled via x402 on Solana."

**Action:**
- Show survey cards with different rewards
- Click into a survey (don't complete if short on time)

### 6. Project Submission (1 minute)

**Show:**
- Project submission form
- Pricing tiers (Basic $50 vs Premium $200)
- Payment flow

**Say:**
> "Projects list by paying a fee - this funds the user rewards. They choose between basic and premium listings.
>
> Payment happens via x402 - they pay once, instantly, with no subscriptions or API keys needed."

### 7. Bonfires AI Integration (2 minutes)

**Show:**
- Backend terminal with Bonfires export logs
- Explain the data flow

**Say:**
> "This is where it gets interesting for the 'x402 Agent Application' track.
>
> Every 60 seconds, we export all user activity to a Bonfires AI agent:
> - What projects users viewed
> - How long they spent on each
> - Survey responses
> - Sentiment votes
>
> This creates a queryable knowledge base. VCs, market makers, and analysts can ask questions like:
> - 'What's the sentiment on AI tokens this week?'
> - 'Which demographics are bullish on dog coins?'
> - 'What projects are degens spending the most time on?'
>
> The AI agent orchestrates micro-payments to users AND intelligently aggregates market sentiment - all autonomous."

### 8. Technical Highlights (1-2 minutes)

**Pull up slides or diagram:**

> "Technical architecture:
> - **Frontend**: Next.js with Solana wallet adapter
> - **Backend**: Node.js with WebSocket for real-time updates
> - **Payments**: x402 protocol for micropayments
> - **Blockchain**: Solana for instant, low-cost settlements
> - **AI**: Bonfires agent for data intelligence
> - **Database**: PostgreSQL + Redis for activity tracking
> - **Data Source**: PumpPortal API for pump.fun integration
>
> Three core innovations:
> 1. **Real-time micropayments** ($0.0001/second) impossible with Stripe
> 2. **Zero friction** - no signups, no KYC, just wallet connect
> 3. **AI-powered insights** - the agent monetizes both payment distribution AND data aggregation"

### 9. Closing (30 seconds)

**Show earnings summary:**

> "In just 5 minutes of demo, users earned real money. Projects got real feedback. And our AI agent built a queryable intelligence database.
>
> This is BoredFi - where boredom pays, and x402 makes it possible.
>
> Questions?"

## Demo Checklist

Before the demo:
- [ ] Backend running and healthy
- [ ] Frontend loaded
- [ ] Database seeded with sample projects
- [ ] Redis running
- [ ] Phantom wallet connected to devnet/testnet
- [ ] Wallet funded with test tokens
- [ ] PumpPortal API responsive (or mock data ready)
- [ ] Bonfires export logs visible
- [ ] Browser dev tools open (optional: to show WebSocket)

## Backup Plans

**If WebSocket fails:**
- Explain the architecture verbally
- Show code for activity tracking

**If PumpPortal API is down:**
- Mock tokens will load automatically
- Mention "using backup data for demo"

**If payments fail:**
- Explain the x402 flow
- Show mock transaction signatures in logs

## Key Talking Points

1. **Problem:** Traditional payment systems can't handle micropayments or instant settlements
2. **Solution:** x402 enables sub-cent payments with zero friction
3. **Innovation:** First platform paying users in real-time for browsing + AI agent monetizing data
4. **Impact:** Makes research profitable for users, valuable for projects
5. **Tracks:** Fits both Track 2 (x402 integration) and Track 5 (agent application)

## Questions You Might Get

**Q: How do you prevent bots?**
A: Activity detection (mouse, scroll, tab focus), rate limiting, behavioral analysis

**Q: What's your revenue model?**
A: 10% platform fee on payments, project listing fees, premium data access

**Q: Does this work on mobile?**
A: Yes! Mobile-first design, works in Phantom mobile browser

**Q: How do you handle tax implications for users?**
A: Users receive 1099s for earnings over $600/year (if US-based)

**Q: What's stopping users from gaming the system?**
A: Rate limits, duplicate detection, wallet-level tracking, payment thresholds

**Q: Why Solana?**
A: Instant finality, sub-cent fees, perfect for micropayments

Good luck! 🚀

