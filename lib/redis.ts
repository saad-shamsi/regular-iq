import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

const globalForRedis = global as unknown as { redis: Redis | undefined };

export const redis =
  globalForRedis.redis ||
  new Redis(REDIS_URL, {
    maxRetriesPerRequest: null,
    // Add graceful silent failure for test instances where redis might not be booted
    retryStrategy(times) {
      if (times > 3) {
        return null; // Stop retrying after 3 attempts
      }
      return Math.min(times * 50, 2000);
    },
  });

if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;

// Simple helper functions for OTP and short-lived caching
export async function setRedisVal(key: string, value: string, expirySeconds: number) {
  try {
    await redis.setex(key, expirySeconds, value);
    return true;
  } catch (err) {
    console.error("Redis Set Error:", err);
    return false;
  }
}

export async function getRedisVal(key: string) {
  try {
    return await redis.get(key);
  } catch (err) {
    console.error("Redis Get Error:", err);
    return null;
  }
}

export async function deleteRedisVal(key: string) {
  try {
    await redis.del(key);
  } catch (err) {
    console.error("Redis Del Error:", err);
  }
}
