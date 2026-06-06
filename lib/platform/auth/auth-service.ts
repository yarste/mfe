/**
 * @platform/auth - Auth Service
 * Client-side authentication service
 */

import { tokenStorage } from './token-storage';
import { isJWTExpired, decodeJWT } from './jwt';
import { eventBus } from '../event-bus';
import type { 
  SignInCredentials, 
  AuthResult, 
  TokenClaims 
} from '../types/context';
import type { User } from '../types/domain/user';
import type { LoginResponse, RefreshTokenResponse } from '../types/api';

// ============================================
// Types
// ============================================

export interface AuthServiceConfig {
  baseUrl: string;
  loginEndpoint?: string;
  refreshEndpoint?: string;
  logoutEndpoint?: string;
  profileEndpoint?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  claims: TokenClaims | null;
  error: string | null;
}

// ============================================
// Auth Service
// ============================================

export class AuthService {
  private config: AuthServiceConfig;
  private refreshPromise: Promise<void> | null = null;

  constructor(config: AuthServiceConfig) {
    this.config = {
      loginEndpoint: '/auth/login',
      refreshEndpoint: '/auth/refresh',
      logoutEndpoint: '/auth/logout',
      profileEndpoint: '/auth/profile',
      ...config,
    };

    // Set up automatic token refresh
    tokenStorage.setRefreshCallback(() => this.refreshToken());
  }

  /**
   * Sign in with credentials
   */
  async signIn(credentials: SignInCredentials): Promise<AuthResult> {
    try {
      const response = await fetch(`${this.config.baseUrl}${this.config.loginEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
          rememberMe: credentials.rememberMe,
        }),
        credentials: 'include', // Include cookies for refresh token
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Login failed' }));
        return {
          success: false,
          error: error.message || 'Invalid credentials',
        };
      }

      const data: LoginResponse = await response.json();
      
      // Store access token in memory
      tokenStorage.setAccessToken(data.accessToken);

      // Decode claims
      const claims = decodeJWT(data.accessToken) as TokenClaims;

      // Fetch full user profile
      const user = await this.fetchProfile();

      return {
        success: true,
        user,
      };
    } catch (error) {
      console.error('[AuthService] Sign in error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  /**
   * Sign out
   */
  async signOut(): Promise<void> {
    try {
      // Call logout endpoint to invalidate refresh token
      await fetch(`${this.config.baseUrl}${this.config.logoutEndpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${tokenStorage.getAccessToken()}`,
        },
      });
    } catch (error) {
      console.error('[AuthService] Logout error:', error);
    } finally {
      // Always clear local state
      tokenStorage.clear();
    }
  }

  /**
   * Refresh access token using refresh token cookie
   */
  async refreshToken(): Promise<void> {
    // Prevent concurrent refresh calls
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.doRefresh();
    
    try {
      await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async doRefresh(): Promise<void> {
    try {
      const response = await fetch(`${this.config.baseUrl}${this.config.refreshEndpoint}`, {
        method: 'POST',
        credentials: 'include', // Send refresh token cookie
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data: RefreshTokenResponse = await response.json();
      tokenStorage.setAccessToken(data.accessToken);
      
      eventBus.emit('auth:token-refreshed');
    } catch (error) {
      console.error('[AuthService] Token refresh failed:', error);
      tokenStorage.clear();
      eventBus.emit('auth:session-expired');
      throw error;
    }
  }

  /**
   * Get current access token
   */
  getAccessToken(): string | null {
    return tokenStorage.getAccessToken();
  }

  /**
   * Get current claims
   */
  getClaims(): TokenClaims | null {
    return tokenStorage.getClaims();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = tokenStorage.getAccessToken();
    return token !== null && !isJWTExpired(token, 60);
  }

  /**
   * Fetch user profile
   */
  async fetchProfile(): Promise<User> {
    const response = await fetch(`${this.config.baseUrl}${this.config.profileEndpoint}`, {
      headers: {
        Authorization: `Bearer ${tokenStorage.getAccessToken()}`,
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }

    const data = await response.json();
    return data.user;
  }

  /**
   * Initialize auth state (check for existing session)
   */
  async initialize(): Promise<AuthState> {
    try {
      // Try to refresh token to see if we have a valid session
      await this.refreshToken();
      
      const user = await this.fetchProfile();
      const claims = this.getClaims();

      return {
        isAuthenticated: true,
        isLoading: false,
        user,
        claims,
        error: null,
      };
    } catch {
      return {
        isAuthenticated: false,
        isLoading: false,
        user: null,
        claims: null,
        error: null,
      };
    }
  }
}

// ============================================
// Factory Function
// ============================================

let authServiceInstance: AuthService | null = null;

export function createAuthService(config: AuthServiceConfig): AuthService {
  authServiceInstance = new AuthService(config);
  return authServiceInstance;
}

export function getAuthService(): AuthService {
  if (!authServiceInstance) {
    throw new Error('AuthService not initialized. Call createAuthService first.');
  }
  return authServiceInstance;
}

// ============================================
// Auth Header Helper
// ============================================

export function getAuthHeaders(): Record<string, string> {
  const token = tokenStorage.getAccessToken();
  if (!token) return {};
  
  return {
    Authorization: `Bearer ${token}`,
  };
}

/**
 * Wrapper for fetch with automatic auth header
 */
export async function authenticatedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const authHeaders = getAuthHeaders();
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...authHeaders,
    },
    credentials: 'include',
  });

  // Handle 401 - try refresh and retry
  if (response.status === 401) {
    try {
      await getAuthService().refreshToken();
      
      // Retry with new token
      return fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          ...getAuthHeaders(),
        },
        credentials: 'include',
      });
    } catch {
      eventBus.emit('auth:session-expired');
      throw new Error('Session expired');
    }
  }

  return response;
}
