/**
 * AI Response Cache — In-Memory TTL Cache
 * 
 * WHY not Redis? For a hackathon, adding Redis is unnecessary infrastructure.
 * A simple in-memory Map with TTL expiry is sufficient for single-instance
 * deployment. The cache key is `${userId}_${type}_${productId}` — ensuring
 * we don't re-query Claude for the same recommendation within the TTL window.
 * 
 * In production, you'd swap this for Redis or MongoDB TTL collection.
 */

class AICache {
  constructor() {
    this.cache = new Map();
    // Cleanup expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => this._cleanup(), 5 * 60 * 1000);
  }

  /**
   * Generate a cache key from the request parameters.
   */
  key(userId, type, productId = 'all') {
    return `${userId}_${type}_${productId}`;
  }

  /**
   * Get cached recommendation if it exists and hasn't expired.
   */
  get(cacheKey) {
    const entry = this.cache.get(cacheKey);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(cacheKey);
      return null;
    }

    return entry.data;
  }

  /**
   * Store a recommendation with TTL.
   * @param {string} cacheKey
   * @param {object} data - The recommendation data
   * @param {number} ttlMs - Time to live in milliseconds
   */
  set(cacheKey, data, ttlMs) {
    this.cache.set(cacheKey, {
      data,
      expiresAt: Date.now() + ttlMs,
      createdAt: Date.now(),
    });
  }

  /**
   * Remove expired entries from the cache.
   */
  _cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.cache) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Clear entire cache (useful for testing).
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Stop the cleanup interval (for graceful shutdown).
   */
  destroy() {
    clearInterval(this.cleanupInterval);
    this.cache.clear();
  }
}

// Singleton instance
module.exports = new AICache();
