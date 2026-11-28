// Giới hạn số request theo IP, lưu trong bộ nhớ (đủ cho đồ án; chạy nhiều instance thì dùng Redis)
const createRateLimiter = ({ windowMs, max, message }) => {
  const hits = new Map(); // ip -> { count, resetAt }

  // Dọn các IP đã hết hạn để Map không phình mãi
  const cleaner = setInterval(() => {
    const now = Date.now();
    hits.forEach((entry, key) => {
      if (entry.resetAt <= now) hits.delete(key);
    });
  }, windowMs);
  cleaner.unref(); // không giữ tiến trình Node sống chỉ vì timer này

  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, message });
    }

    entry.count += 1;
    return next();
  };
};

module.exports = { createRateLimiter };