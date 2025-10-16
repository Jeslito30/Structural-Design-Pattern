// Caching Proxy (Proxy Pattern)

export class StreamProxy {
  async fetch(url) {
    throw new Error('fetch() must be implemented');
  }
}

export class CachingProxy extends StreamProxy {
  constructor() {
    super();
    this.cache = new Map();
    this.cacheStats = new Map();
  }

  async fetch(url) {
    // Check if URL is in cache
    if (this.cache.has(url)) {
      const stats = this.cacheStats.get(url);
      stats.hits += 1;
      stats.lastAccessed = new Date();
      return {
        data: this.cache.get(url),
        cached: true,
        stats
      };
    }

    // Fetch from remote
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      
      // Store in cache
      this.cache.set(url, blob);
      this.cacheStats.set(url, {
        url,
        size: blob.size,
        cached: new Date(),
        lastAccessed: new Date(),
        hits: 0
      });

      return {
        data: blob,
        cached: false,
        stats: this.cacheStats.get(url)
      };
    } catch (error) {
      throw new Error(`Failed to fetch ${url}: ${error.message}`);
    }
  }

  invalidate(url) {
    if (url) {
      this.cache.delete(url);
      this.cacheStats.delete(url);
      return true;
    }
    return false;
  }

  clearAll() {
    const count = this.cache.size;
    this.cache.clear();
    this.cacheStats.clear();
    return count;
  }

  getCacheStats() {
    return Array.from(this.cacheStats.values());
  }

  getTotalCacheSize() {
    let total = 0;
    for (const stats of this.cacheStats.values()) {
      total += stats.size;
    }
    return total;
  }
}
