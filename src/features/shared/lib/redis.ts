import Redis from "ioredis";
import { config } from "dotenv";

config();

const getRedisUrl = () => {
    if (process.env.REDIS_URL) {
        return process.env.REDIS_URL;
    }
    return `redis://${process.env.REDIS_HOST || "localhost"}:${process.env.REDIS_PORT || 6379}`;
};

const redis = new Redis(getRedisUrl(), {
    maxRetriesPerRequest: null,
    retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
    },
});

redis.on("error", (error) => {
    console.error("[Redis] Error:", error);
});

redis.on("connect", () => {
    console.log("[Redis] Connected to server");
});

export default redis;

/**
 * Redis Key Prefixes
 */
export const REDIS_KEYS = {
    OTP: (userId: string, type: string) => `otp:${userId}:${type}`,
    SESSION_BLACKLIST: (sessionId: string) => `blacklist:session:${sessionId}`,
    RATE_LIMIT: (ip: string, path: string) => `ratelimit:${ip}:${path}`,
    PENDING_EMAIL_CHANGE: (userId: string) => `pending:email_change:${userId}`,
    PENDING_PHONE_CHANGE: (userId: string) => `pending:phone_change:${userId}`,
};

/**
 * Cache TTLs (in seconds)
 */
export const CACHE_TTL = {
    OTP: 300, // 5 minutes
    OTP_EMAIL_CHANGE: 900, // 15 minutes for email/phone change
    SESSION_BLACKLIST: 7 * 24 * 60 * 60, // 7 days (match refresh token)
};
