/**
 * @platform/auth - Main Export
 */

import { decodeJWT } from './jwt';
import { getAuthService } from './auth-service';

// Token storage
export {
  tokenStorage,
  TokenStorage,
  REFRESH_TOKEN_COOKIE,
  SESSION_COOKIE,
  defaultCookieOptions,
  createCookieString,
  createDeleteCookieString,
  parseCookies,
  type CookieOptions,
} from './token-storage';

// JWT utilities
export {
  verifyJWT,
  verifyJWTWithSecret,
  decodeJWT,
  isJWTExpired,
  getJWTExpiry,
  generateJWT,
  generateRefreshToken,
  decodeJWT as decodeToken,
  isJWTExpired as isTokenExpired,
  getJWTExpiry as getTokenExpiryTime,
  verifyJWT as verifyTokenEdge,
  type JWTVerifyOptions,
  type VerifyResult,
} from './jwt';

export function extractClaims(token: string) {
  try {
    return decodeJWT(token);
  } catch {
    return null;
  }
}

// Auth service
export {
  AuthService,
  createAuthService,
  getAuthService,
  getAuthHeaders,
  authenticatedFetch,
  type AuthServiceConfig,
  type AuthState,
} from './auth-service';

export const authService = {
  get instance() {
    return getAuthService();
  },
  signIn: (credentials: any) => getAuthService().signIn(credentials),
  signOut: () => getAuthService().signOut(),
  refreshToken: () => getAuthService().refreshToken(),
  getAccessToken: () => getAuthService().getAccessToken(),
  getClaims: () => getAuthService().getClaims(),
  isAuthenticated: () => getAuthService().isAuthenticated(),
  fetchProfile: () => getAuthService().fetchProfile(),
  initialize: () => getAuthService().initialize(),
};

// Guards
export {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  hasAnyRole,
  hasAllRoles,
  checkAccess,
  createGuard,
  guards,
  createRouteGuard,
  AuthGuard,
  PermissionGuard,
  RoleGuard,
  ChannelGuard,
  withPermission,
  withRole,
  useAuthGuard,
  usePermissionGuard,
  type GuardConfig,
  type GuardResult,
  type RouteGuardConfig,
} from './guards';

// Middleware
export {
  createAuthMiddleware,
  getUserFromHeaders,
  withAuth,
  type MiddlewareAuthConfig,
  type AuthenticatedRequest,
} from './middleware';

