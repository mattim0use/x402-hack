import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redis.on('error', (err) => {
  console.error('Redis error:', err);
});

redis.on('connect', () => {
  console.log('✅ Connected to Redis');
});

// Helper functions for activity tracking
export const setUserActivity = async (
  sessionToken: string,
  userId: string,
  earnings: number
) => {
  await redis.setex(
    `session:${sessionToken}`,
    300, // 5 minute expiry
    JSON.stringify({ userId, earnings, lastUpdate: Date.now() })
  );
};

export const getUserActivity = async (sessionToken: string) => {
  const data = await redis.get(`session:${sessionToken}`);
  return data ? JSON.parse(data) : null;
};

export const incrementEarnings = async (sessionToken: string, amount: number) => {
  const activity = await getUserActivity(sessionToken);
  if (activity) {
    activity.earnings += amount;
    activity.lastUpdate = Date.now();
    await setUserActivity(sessionToken, activity.userId, activity.earnings);
  }
  return activity;
};

// Rate limiting
export const checkRateLimit = async (
  userId: string,
  action: string,
  maxCount: number,
  windowMs: number
): Promise<boolean> => {
  const key = `ratelimit:${userId}:${action}`;
  const current = await redis.get(key);
  
  if (!current) {
    await redis.setex(key, Math.floor(windowMs / 1000), '1');
    return true;
  }
  
  const count = parseInt(current);
  if (count >= maxCount) {
    return false;
  }
  
  await redis.incr(key);
  return true;
};

export default redis;

