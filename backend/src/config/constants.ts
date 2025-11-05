export const PAYMENT_RATES = {
  BROWSING_PER_SECOND: 0.0001, // $0.0001 per second of active browsing
  VOTE_REWARD: 0.001, // $0.001 per sentiment vote
  SURVEY_BASE: 0.25, // $0.25 base for surveys
  AD_WATCH: 0.01, // $0.01 per 30 second ad
};

export const RATE_LIMITS = {
  VOTES_PER_HOUR: 100,
  SURVEYS_PER_DAY: 20,
  MAX_SESSIONS_PER_WALLET: 3,
  HEARTBEAT_TIMEOUT: 15000, // 15 seconds
};

export const PAYMENT_SETTINGS = {
  BATCH_INTERVAL: 60000, // Settle payments every 60 seconds
  MIN_PAYOUT: 0.01, // Minimum $0.01 to payout
  PLATFORM_FEE: 0.1, // 10% platform fee
};

export const PROJECT_LISTING = {
  BASIC_FEE: 50, // $50 SOL
  PREMIUM_FEE: 200, // $200 SOL
  LISTING_DURATION_DAYS: 7,
};

export const SOLANA = {
  USDC_ADDRESS: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  NETWORK: process.env.SOLANA_NETWORK || 'mainnet-beta',
  RPC_URL: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
};

export const ACTIVITY_TYPES = {
  BROWSE: 'browse',
  VIEW_PROJECT: 'view_project',
  WATCH_STREAM: 'watch_stream',
  CLICK: 'click',
  VOTE: 'vote',
  SURVEY: 'survey',
};

export const BONFIRES = {
  AGENT_ID: process.env.BONFIRES_AGENT_ID || '68efb45405d54e26fee20023',
  API_URL: process.env.BONFIRES_API_URL || 'https://tnt-v2-staging.api.bot.fun/',
  EXPORT_INTERVAL: 60000, // Export every 60 seconds
};

