import NodeCache from 'node-cache';

// Create cache instance with standard check period
const globalCache = new NodeCache({ stdTTL: 1800, checkperiod: 120 }); // standard 30 min TTL

/**
 * Cache utility functions
 */
export const cache = {
  get: (key) => {
    return globalCache.get(key);
  },

  set: (key, value, ttlSeconds) => {
    if (ttlSeconds !== undefined) {
      return globalCache.set(key, value, ttlSeconds);
    }
    return globalCache.set(key, value);
  },

  delete: (key) => {
    return globalCache.del(key);
  },

  flush: () => {
    return globalCache.flushAll();
  }
};
