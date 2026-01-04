import type { RateLimitResult } from '@/types';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const LIMITS: Record<string, RateLimitConfig> = {
  generate: { maxRequests: 20, windowMs: 60000 }, // 20 per minute
  riff: { maxRequests: 30, windowMs: 60000 }, // 30 per minute
  upload: { maxRequests: 10, windowMs: 60000 }, // 10 per minute
};

/**
 * Client-side rate limiter using localStorage
 */
class RateLimiter {
  private getStorageKey(endpoint: string): string {
    return `volt_rate_limit_${endpoint}`;
  }

  private getTimestamps(endpoint: string): number[] {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(this.getStorageKey(endpoint));
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private setTimestamps(endpoint: string, timestamps: number[]): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(this.getStorageKey(endpoint), JSON.stringify(timestamps));
    } catch {
      // Storage full or unavailable, continue without persisting
    }
  }

  /**
   * Check if a request can be made to the given endpoint
   */
  canMakeRequest(endpoint: string): RateLimitResult {
    const config = LIMITS[endpoint];
    if (!config) {
      return { allowed: true, remaining: Infinity };
    }

    const now = Date.now();
    const timestamps = this.getTimestamps(endpoint);

    // Filter out expired timestamps
    const validTimestamps = timestamps.filter((t) => now - t < config.windowMs);

    if (validTimestamps.length >= config.maxRequests) {
      const oldestTimestamp = validTimestamps[0];
      const retryAfter = Math.ceil((config.windowMs - (now - oldestTimestamp)) / 1000);

      return {
        allowed: false,
        remaining: 0,
        retryAfter,
      };
    }

    return {
      allowed: true,
      remaining: config.maxRequests - validTimestamps.length,
    };
  }

  /**
   * Record a request to the given endpoint
   */
  recordRequest(endpoint: string): void {
    const config = LIMITS[endpoint];
    if (!config) return;

    const now = Date.now();
    const timestamps = this.getTimestamps(endpoint);

    // Filter out expired timestamps and add new one
    const validTimestamps = timestamps.filter((t) => now - t < config.windowMs);
    validTimestamps.push(now);

    this.setTimestamps(endpoint, validTimestamps);
  }

  /**
   * Get remaining requests for an endpoint
   */
  getRemainingRequests(endpoint: string): number {
    const result = this.canMakeRequest(endpoint);
    return result.remaining;
  }

  /**
   * Clear rate limit data for an endpoint (useful for testing)
   */
  clear(endpoint: string): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.removeItem(this.getStorageKey(endpoint));
    } catch {
      // Ignore errors
    }
  }
}

// Export singleton instance
export const rateLimiter = new RateLimiter();
