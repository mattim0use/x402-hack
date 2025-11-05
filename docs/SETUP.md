# BoredFi Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis
- Phantom wallet extension
- Git

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd boredfi

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

```bash
# Create database
createdb boredfi

# Run migrations
psql boredfi < ../database/schema.sql
```

### 3. Redis Setup

```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis
```

### 4. Environment Configuration

**Backend** (`backend/.env`):
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values
```

**Frontend** (`frontend/.env.local`):
```bash
cp frontend/.env.example frontend/.env.local
# Edit frontend/.env.local with your values
```

### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Redis:**
```bash
redis-server
```

### 6. Access the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Health check: http://localhost:3001/health

## Configuration

### Required Environment Variables

#### Backend
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `SOLANA_RPC_URL` - Solana RPC endpoint
- `BONFIRES_AGENT_ID` - Your Bonfires agent ID
- `BONFIRES_API_KEY` - Your Bonfires API key

#### Frontend
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_WS_URL` - WebSocket URL
- `NEXT_PUBLIC_SOLANA_RPC_URL` - Solana RPC endpoint

## Development Tips

### Database Migrations

To reset the database:
```bash
dropdb boredfi
createdb boredfi
psql boredfi < database/schema.sql
```

### Debugging WebSocket

Check WebSocket connection in browser console:
```javascript
// Should see these logs:
// ✅ WebSocket connected
// Session started: {...}
```

### Testing Payments

For development, payments are mocked. See `backend/src/services/paymentProcessor.ts` to implement real x402 payments.

### PumpPortal API

The app uses PumpPortal API for pump.fun data. If the API is down, mock data will be returned automatically.

## Production Deployment

### Backend

1. Build TypeScript:
```bash
cd backend
npm run build
```

2. Set production environment variables

3. Start with PM2:
```bash
pm2 start dist/index.js --name boredfi-backend
```

### Frontend

1. Build Next.js:
```bash
cd frontend
npm run build
```

2. Start production server:
```bash
npm start
```

Or deploy to Vercel:
```bash
vercel --prod
```

### Database

1. Use managed PostgreSQL (RDS, Supabase, etc.)
2. Run migrations on production database
3. Set up backups

### Redis

Use managed Redis (Redis Cloud, ElastiCache, etc.)

## Troubleshooting

### "Cannot connect to PostgreSQL"
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in .env
- Check firewall settings

### "WebSocket connection failed"
- Ensure backend is running on correct port
- Check CORS settings in backend/src/index.ts
- Verify NEXT_PUBLIC_WS_URL in frontend .env

### "Wallet not connecting"
- Install Phantom wallet extension
- Switch to correct Solana network (mainnet/devnet)
- Clear browser cache

### "Earnings not updating"
- Check WebSocket connection (see browser console)
- Verify heartbeat is being sent (Network tab)
- Check Redis is running

## Support

For issues and questions:
- GitHub Issues: <your-repo-url>/issues
- Discord: [Link to Discord]
- Documentation: https://x402.gitbook.io/x402

## License

MIT

