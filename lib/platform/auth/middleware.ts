/**
 * @platform/auth - Next.js Middleware Helper
 * Edge-compatible auth middleware for Next.js
 */

import { NextResponse, type NextRequest } from 'next/server';
import * as jose from 'jose';

// ============================================
// Types
// ============================================

export interface MiddlewareAuthConfig {
  jwksUrl?: string;
  secret?: string;
  cookieName?: string;
  headerName?: string;
  audience?: string | string[];
  issuer?: string;
  publicPaths?: string[];
  loginPath?: string;
  onUnauthorized?: (request: NextRequest) => NextResponse | Promise<NextResponse>;
}

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
    roles: string[];
    permissions: string[];
  };
}

// ============================================
// Default Config
// ============================================

const defaultConfig: Required<MiddlewareAuthConfig> = {
  jwksUrl: process.env.AUTH_JWKS_URL || '',
  secret: process.env.AUTH_SECRET || '',
  cookieName: 'platform_access_token',
  headerName: 'authorization',
  audience: [],
  issuer: '',
  publicPaths: ['/login', '/register', '/forgot-password', '/api/auth'],
  loginPath: '/login',
  onUnauthorized: (request) => {
    const url = new URL(defaultConfig.loginPath, request.url);
    url.searchParams.set('from', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  },
};

// ============================================
// JWKS Cache for Edge
// ============================================

let cachedJWKS: jose.JWTVerifyGetKey | null = null;

async function getJWKS(jwksUrl: string): Promise<jose.JWTVerifyGetKey> {
  if (!cachedJWKS) {
    cachedJWKS = jose.createRemoteJWKSet(new URL(jwksUrl));
  }
  return cachedJWKS;
}

// ============================================
// Token Extraction
// ============================================

function extractToken(request: NextRequest, config: MiddlewareAuthConfig): string | null {
  // Try cookie first
  const cookieToken = request.cookies.get(config.cookieName || defaultConfig.cookieName)?.value;
  if (cookieToken) return cookieToken;

  // Try Authorization header
  const authHeader = request.headers.get(config.headerName || defaultConfig.headerName);
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  return null;
}

// ============================================
// Path Matching
// ============================================

function isPublicPath(pathname: string, publicPaths: string[]): boolean {
  return publicPaths.some(path => {
    if (path.endsWith('*')) {
      return pathname.startsWith(path.slice(0, -1));
    }
    return pathname === path || pathname.startsWith(path + '/');
  });
}

// ============================================
// Middleware Factory
// ============================================

export function createAuthMiddleware(userConfig: MiddlewareAuthConfig = {}) {
  const config = { ...defaultConfig, ...userConfig };

  return async function authMiddleware(request: NextRequest): Promise<NextResponse> {
    const { pathname } = request.nextUrl;

    // Skip public paths
    if (isPublicPath(pathname, config.publicPaths)) {
      return NextResponse.next();
    }

    // Extract token
    const token = extractToken(request, config);
    
    if (!token) {
      return config.onUnauthorized(request);
    }

    try {
      let payload: jose.JWTPayload;

      // Verify with JWKS or secret
      if (config.jwksUrl) {
        const jwks = await getJWKS(config.jwksUrl);
        const result = await jose.jwtVerify(token, jwks, {
          audience: config.audience || undefined,
          issuer: config.issuer || undefined,
        });
        payload = result.payload;
      } else if (config.secret) {
        const secretKey = new TextEncoder().encode(config.secret);
        const result = await jose.jwtVerify(token, secretKey, {
          audience: config.audience || undefined,
          issuer: config.issuer || undefined,
        });
        payload = result.payload;
      } else {
        throw new Error('No JWKS URL or secret configured');
      }

      // Add user info to request headers for downstream use
      const response = NextResponse.next();
      
      // Add claims to headers for server components
      response.headers.set('x-user-id', (payload.sub as string) || '');
      response.headers.set('x-user-email', (payload.email as string) || '');
      response.headers.set('x-user-roles', JSON.stringify(payload.roles || []));
      response.headers.set('x-user-permissions', JSON.stringify(payload.permissions || []));
      response.headers.set('x-user-channel', (payload.channel as string) || '');
      
      if (payload.organizations) {
        response.headers.set('x-user-organizations', JSON.stringify(payload.organizations));
      }

      return response;
    } catch (error) {
      console.error('[AuthMiddleware] Token verification failed:', error);
      return config.onUnauthorized(request);
    }
  };
}

// ============================================
// Helper to get user from headers (Server Components)
// ============================================

export function getUserFromHeaders(headers: Headers) {
  const userId = headers.get('x-user-id');
  
  if (!userId) return null;

  return {
    id: userId,
    email: headers.get('x-user-email') || '',
    roles: JSON.parse(headers.get('x-user-roles') || '[]'),
    permissions: JSON.parse(headers.get('x-user-permissions') || '[]'),
    channel: headers.get('x-user-channel') || 'B2B',
    organizations: JSON.parse(headers.get('x-user-organizations') || '[]'),
  };
}

// ============================================
// API Route Protection Helper
// ============================================

export function withAuth<T extends (...args: unknown[]) => Promise<Response>>(
  handler: T,
  config: MiddlewareAuthConfig = {}
): T {
  return (async (...args: unknown[]) => {
    const request = args[0] as NextRequest;
    const token = extractToken(request, { ...defaultConfig, ...config });

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    try {
      const mergedConfig = { ...defaultConfig, ...config };
      
      if (mergedConfig.jwksUrl) {
        const jwks = await getJWKS(mergedConfig.jwksUrl);
        await jose.jwtVerify(token, jwks, {
          audience: mergedConfig.audience || undefined,
          issuer: mergedConfig.issuer || undefined,
        });
      } else if (mergedConfig.secret) {
        const secretKey = new TextEncoder().encode(mergedConfig.secret);
        await jose.jwtVerify(token, secretKey);
      }

      return handler(...args);
    } catch {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }
  }) as T;
}
