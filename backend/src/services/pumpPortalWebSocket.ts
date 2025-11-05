import WebSocket from 'ws';

interface PumpFunToken {
  mint: string;
  name: string;
  symbol: string;
  description?: string;
  image?: string;
  twitter?: string;
  telegram?: string;
  website?: string;
  createdTimestamp: number;
  marketCapSol?: number;
  marketCap?: number;
  priceNative?: number;
  price?: number;
}

const recentTokens: PumpFunToken[] = [];
const MAX_TOKENS = 100;

let ws: WebSocket | null = null;

export const startPumpPortalWebSocket = () => {
  console.log('🔌 Connecting to PumpPortal WebSocket...');

  ws = new WebSocket('wss://pumpportal.fun/api/data');

  ws.on('open', () => {
    console.log('✅ Connected to PumpPortal WebSocket');
    
    // Subscribe to new token events
    const payload = {
      method: 'subscribeNewToken',
    };
    
    ws?.send(JSON.stringify(payload));
    console.log('📡 Subscribed to new token events');
  });

  ws.on('message', (data: WebSocket.Data) => {
    try {
      const message = JSON.parse(data.toString());
      
      // New token created
      if (message.txType === 'create') {
        const token: PumpFunToken = {
          mint: message.mint || message.signature,
          name: message.name || 'Unknown Token',
          symbol: message.symbol || 'UNKNOWN',
          description: message.description,
          image: message.uri || message.image,
          twitter: message.twitter,
          telegram: message.telegram,
          website: message.website,
          createdTimestamp: message.timestamp || Date.now(),
          marketCapSol: message.marketCapSol,
          marketCap: message.usdMarketCap,
          priceNative: message.vSolInBondingCurve,
          price: message.price,
        };

        // Add to recent tokens (keep newest first)
        recentTokens.unshift(token);
        
        // Keep only last 100 tokens
        if (recentTokens.length > MAX_TOKENS) {
          recentTokens.pop();
        }

        console.log(`🆕 New token: ${token.symbol} (${token.name})`);
      }
    } catch (error) {
      console.error('Error parsing PumpPortal message:', error);
    }
  });

  ws.on('error', (error) => {
    console.error('❌ PumpPortal WebSocket error:', error);
  });

  ws.on('close', () => {
    console.log('🔌 PumpPortal WebSocket closed. Reconnecting in 5s...');
    
    // Reconnect after 5 seconds
    setTimeout(() => {
      startPumpPortalWebSocket();
    }, 5000);
  });
};

export const getRecentTokens = (limit: number = 50): PumpFunToken[] => {
  return recentTokens.slice(0, limit);
};

export const closePumpPortalWebSocket = () => {
  if (ws) {
    ws.close();
    ws = null;
  }
};

