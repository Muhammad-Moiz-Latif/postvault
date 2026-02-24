import { Request, Response, NextFunction } from "express";
import { client } from "../redis/client";

interface RateLimiterOptions {
    windowInSeconds: number;
    maxRequests: number;
    keyGenerator?: (req: Request) => string;
}

export function rateLimiter(options: RateLimiterOptions) {
    const { windowInSeconds, maxRequests, keyGenerator } = options;

    return async function (req: Request, res: Response, next: NextFunction) {
        try {
            // Default key = IP-based
            const identifier =
                keyGenerator?.(req) || req.ip || "unknown";

            const key = `rate_limit:${identifier}`;

            // Atomic increment
            const current = await client.incr(key);

            // If first request, set expiration
            if (current === 1) {
                await client.expire(key, windowInSeconds);
            }

            // Set useful headers (good API practice)
            res.setHeader("X-RateLimit-Limit", maxRequests);
            res.setHeader("X-RateLimit-Remaining", Math.max(maxRequests - current, 0));
            res.setHeader("X-RateLimit-Reset", windowInSeconds);

            if (current > maxRequests) {
                return res.status(429).json({
                    message: "Too many requests. Please try again later."
                });
            }

            next();
        } catch (error) {
            console.error("Rate limiter error:", error);

            // 🔥 Fail-open strategy
            // If Redis fails, do NOT block traffic
            next();
        }
    };
}