// Simple in-memory rate limiter
const rateLimitStore = new Map();

const createRateLimiter = (options) => {
    const { windowMs, max, message } = options;

    return (req, res, next) => {
        const key = req.ip;
        const now = Date.now();

        if (!rateLimitStore.has(key)) {
            rateLimitStore.set(key, { count: 1, startTime: now });
            return next();
        }

        const record = rateLimitStore.get(key);

        if (now - record.startTime > windowMs) {
            // Reset window
            rateLimitStore.set(key, { count: 1, startTime: now });
            return next();
        }

        if (record.count >= max) {
            return res.status(429).json({
                success: false,
                message: message || 'Too many requests, please try again later'
            });
        }

        record.count++;
        rateLimitStore.set(key, record);
        next();
    };
};

// General API rate limiter - 100 requests per 15 minutes
const apiLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests from this IP, please try again after 15 minutes'
});

// Auth rate limiter - 10 requests per hour
const authLimiter = createRateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    message: 'Too many authentication attempts, please try again after an hour'
});

// Strict rate limiter - 10 requests per minute
const strictLimiter = createRateLimiter({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    message: 'Too many requests, please try again after a minute'
});

module.exports = { apiLimiter, authLimiter, strictLimiter };
