import { env } from '@/lib/config/env'

// In-memory blacklist for development
// In production, use Redis or database for persistence
const tokenBlacklist = new Set<string>()

/**
 * Add token to blacklist
 */
export function blacklistToken(token: string): void {
  tokenBlacklist.add(token)
  
  // Clean up old tokens periodically (optional)
  if (tokenBlacklist.size > 1000) {
    // In production, implement proper cleanup strategy
    console.log('Token blacklist size:', tokenBlacklist.size)
  }
}

/**
 * Check if token is blacklisted
 */
export function isTokenBlacklisted(token: string): boolean {
  return tokenBlacklist.has(token)
}

/**
 * Remove token from blacklist (for testing purposes)
 */
export function removeFromBlacklist(token: string): void {
  tokenBlacklist.delete(token)
}

/**
 * Get blacklist size (for monitoring)
 */
export function getBlacklistSize(): number {
  return tokenBlacklist.size
}

/**
 * Clear entire blacklist (for testing purposes)
 */
export function clearBlacklist(): void {
  tokenBlacklist.clear()
}

