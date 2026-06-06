/**
 * @platform/auth - JWT Verification
 * Server-side JWT verification using JWKS
 */

import * as jose from 'jose';

// ============================================
// Types
// ============================================

export interface JWTVerifyOptions {
  audience?: string | string[];
  issuer?: string;
  algorithms?: string[];
  clockTolerance?: number;
}

export interface VerifyResult {
  valid: boolean;
  payload?: jose.JWTPayload;
  error?: string;
}

// ============================================
// JWKS Cache
// ============================================

interface JWKSCache {
  jwks: jose.JWTVerifyGetKey | null;
  createdAt: number;
  url: string;
}

const jwksCache: Map<string, JWKSCache> = new Map();
const JWKS_CACHE_TTL = 60 * 60 * 1000; // 1 hour

/**
 * Get or create JWKS for a given URL
 */
async function getJWKS(jwksUrl: string): Promise<jose.JWTVerifyGetKey> {
  const cached = jwksCache.get(jwksUrl);
  
  if (cached && Date.now() - cached.createdAt < JWKS_CACHE_TTL) {
    return cached.jwks!;
  }

  const jwks = jose.createRemoteJWKSet(new URL(jwksUrl));
  
  jwksCache.set(jwksUrl, {
    jwks,
    createdAt: Date.now(),
    url: jwksUrl,
  });

  return jwks;
}

// ============================================
// JWT Verification
// ============================================

/**
 * Verify JWT token using JWKS endpoint
 */
export async function verifyJWT(
  token: string,
  jwksUrl: string,
  options: JWTVerifyOptions = {}
): Promise<VerifyResult> {
  try {
    const jwks = await getJWKS(jwksUrl);
    
    const { payload } = await jose.jwtVerify(token, jwks, {
      audience: options.audience,
      issuer: options.issuer,
      algorithms: options.algorithms ?? ['RS256', 'ES256'],
      clockTolerance: options.clockTolerance ?? 60, // 60 second tolerance
    });

    return {
      valid: true,
      payload,
    };
  } catch (error) {
    if (error instanceof jose.errors.JWTExpired) {
      return { valid: false, error: 'Token expired' };
    }
    if (error instanceof jose.errors.JWTClaimValidationFailed) {
      return { valid: false, error: `Claim validation failed: ${error.message}` };
    }
    if (error instanceof jose.errors.JWSSignatureVerificationFailed) {
      return { valid: false, error: 'Invalid signature' };
    }
    
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}

/**
 * Verify JWT with a symmetric secret
 */
export async function verifyJWTWithSecret(
  token: string,
  secret: string,
  options: JWTVerifyOptions = {}
): Promise<VerifyResult> {
  try {
    const secretKey = new TextEncoder().encode(secret);
    
    const { payload } = await jose.jwtVerify(token, secretKey, {
      audience: options.audience,
      issuer: options.issuer,
      algorithms: options.algorithms ?? ['HS256', 'HS384', 'HS512'],
      clockTolerance: options.clockTolerance ?? 60,
    });

    return {
      valid: true,
      payload,
    };
  } catch (error) {
    if (error instanceof jose.errors.JWTExpired) {
      return { valid: false, error: 'Token expired' };
    }
    if (error instanceof jose.errors.JWTClaimValidationFailed) {
      return { valid: false, error: `Claim validation failed: ${error.message}` };
    }
    
    return {
      valid: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}

/**
 * Decode JWT without verification (for debugging)
 */
export function decodeJWT(token: string): jose.JWTPayload | null {
  try {
    const claims = jose.decodeJwt(token);
    return claims;
  } catch {
    return null;
  }
}

/**
 * Check if JWT is expired
 */
export function isJWTExpired(token: string, bufferSeconds: number = 0): boolean {
  try {
    const claims = jose.decodeJwt(token);
    if (!claims.exp) return false;
    
    const expiryTime = claims.exp * 1000;
    const bufferMs = bufferSeconds * 1000;
    
    return Date.now() >= expiryTime - bufferMs;
  } catch {
    return true;
  }
}

/**
 * Get JWT expiry time
 */
export function getJWTExpiry(token: string): Date | null {
  try {
    const claims = jose.decodeJwt(token);
    if (!claims.exp) return null;
    
    return new Date(claims.exp * 1000);
  } catch {
    return null;
  }
}

// ============================================
// Token Generation (for testing/mock)
// ============================================

/**
 * Generate a signed JWT (for testing)
 */
export async function generateJWT(
  payload: jose.JWTPayload,
  secret: string,
  expiresIn: string = '15m'
): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);
  
  const token = await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey);

  return token;
}

/**
 * Generate a refresh token
 */
export async function generateRefreshToken(
  userId: string,
  secret: string,
  expiresIn: string = '7d'
): Promise<string> {
  const payload = {
    sub: userId,
    type: 'refresh',
    jti: crypto.randomUUID(),
  };

  return generateJWT(payload, secret, expiresIn);
}
