// Tiny in-memory rate limiter (single-instance deployment): fixed window
// per IP+key. Swap for a shared store (Redis) if the API is ever scaled out.
const buckets = new Map();

const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 100, key = 'default' } = {}) => (req, res, next) => {
    const id = `${key}:${req.ip || req.socket?.remoteAddress || 'unknown'}`;
    const now = Date.now();
    let bucket = buckets.get(id);
    if (!bucket || now - bucket.start >= windowMs) {
        bucket = { start: now, count: 0 };
        buckets.set(id, bucket);
    }
    bucket.count += 1;
    if (bucket.count > max) {
        return res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' });
    }
    next();
};

export default rateLimit;
