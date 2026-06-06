/**
 * @platform/auth - Token Storage
 * Secure token management in memory (XSS protection)
 */

import { decodeJwt } from 'jose';
import type { TokenClaims } from '../types/context';

// ============================================
// Token Storage (Memory Only for Security)
// ============================================

export class TokenStorage {
  private accessToken: string | null = null;
  private idToken: string | null = null;
  private tokenExpiry: number = 0;
  private refreshScheduled: boolean = false;
  private refreshCallback: (() => Promise<void>) | null = null;

  /**
   * Store access token (memory only)
   */
  setAccessToken(token: string): void {
    this.accessToken = token;
    
    try {
      const decoded = decodeJwt<{ exp: number }>(token);
      this.tokenExpiry = (decoded.exp ?? 0) * 1000;
      this.scheduleRefresh();
    } catch (error) {
      console.error('[TokenStorage] Failed to decode token:', error);
      this.tokenExpiry = Date.now() + 15 * 60 * 1000; // Default 15 min
    }
  }

  /**
   * Get access token if valid
   */
  getAccessToken(): string | null {
    // Return null if expired or expiring soon (60 sec buffer)
    if (Date.now() >= this.tokenExpiry - 60000) {
      return null;
    }
    return this.accessToken;
  }

  /**
   * Store ID token
   */
  setIdToken(token: string): void {
    this.idToken = token;
  }

  /**
   * Get ID token
   */
  getIdToken(): string | null {
    return this.idToken;
  }

  /**
   * Decode and get claims from access token
   */
  getClaims(): TokenClaims | null {
    if (!this.accessToken) return null;
    
    try {
      return decodeJwt<TokenClaims>(this.accessToken);
    } catch {
      return null;
    }
  }

  /**
   * Check if token is expired
   */
  isExpired(): boolean {
    return Date.now() >= this.tokenExpiry;
  }

  /**
   * Check if token is expiring soon (within buffer)
   */
  isExpiringSoon(bufferMs: number = 60000): boolean {
    return Date.now() >= this.tokenExpiry - bufferMs;
  }

  /**
   * Get time until expiry in milliseconds
   */
  getTimeUntilExpiry(): number {
    return Math.max(0, this.tokenExpiry - Date.now());
  }

  /**
   * Set refresh callback for automatic token refresh
   */
  setRefreshCallback(callback: () => Promise<void>): void {
    this.refreshCallback = callback;
    this.scheduleRefresh();
  }

  /**
   * Clear all tokens
   */
  clear(): void {
    this.accessToken = null;
    this.idToken = null;
    this.tokenExpiry = 0;
    this.refreshScheduled = false;
  }

  /**
   * Schedule automatic token refresh
   */
  private scheduleRefresh(): void {
    if (this.refreshScheduled || !this.refreshCallback) return;

    const timeUntilRefresh = this.getTimeUntilExpiry() - 60000; // Refresh 1 min before expiry
    
    if (timeUntilRefresh <= 0) {
      // Token already expired or expiring, refresh now
      this.refreshCallback().catch(console.error);
      return;
    }

    this.refreshScheduled = true;
    
    setTimeout(() => {
      this.refreshScheduled = false;
      if (this.refreshCallback && this.accessToken) {
        this.refreshCallback().catch(console.error);
      }
    }, timeUntilRefresh);
  }
}

// Singleton instance
export const tokenStorage = new TokenStorage();

// ============================================
// Secure Cookie Helpers (for server-side)
// ============================================

export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'strict' | 'lax' | 'none';
  path: string;
  maxAge?: number;
  domain?: string;
}

export const REFRESH_TOKEN_COOKIE = 'platform_refresh_token';
export const SESSION_COOKIE = 'platform_session';

export const defaultCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

/**
 * Create cookie string for Set-Cookie header
 */
export function createCookieString(
  name: string,
  value: string,
  options: Partial<CookieOptions> = {}
): string {
  const opts = { ...defaultCookieOptions, ...options };
  
  let cookie = `${name}=${encodeURIComponent(value)}`;
  
  if (opts.httpOnly) cookie += '; HttpOnly';
  if (opts.secure) cookie += '; Secure';
  if (opts.sameSite) cookie += `; SameSite=${opts.sameSite}`;
  if (opts.path) cookie += `; Path=${opts.path}`;
  if (opts.maxAge) cookie += `; Max-Age=${opts.maxAge}`;
  if (opts.domain) cookie += `; Domain=${opts.domain}`;
  
  return cookie;
}

/**
 * Create cookie string for deletion
 */
export function createDeleteCookieString(name: string, path: string = '/'): string {
  return `${name}=; Path=${path}; Max-Age=0`;
}

/**
 * Parse cookies from cookie string
 */
export function parseCookies(cookieString: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  
  if (!cookieString) return cookies;
  
  cookieString.split(';').forEach(cookie => {
    const [name, ...rest] = cookie.split('=');
    const trimmedName = name?.trim();
    if (trimmedName) {
      cookies[trimmedName] = decodeURIComponent(rest.join('=').trim());
    }
  });
  
  return cookies;
}
