/**
 * @platform/auth - Permission Guards
 * Route and component protection utilities
 */

import type { TokenClaims } from '../types/context';

// ============================================
// Types
// ============================================

export interface GuardConfig {
  requiredRoles?: string[];
  requiredPermissions?: string[];
  requireAll?: boolean; // true = AND, false = OR
  customCheck?: (claims: TokenClaims) => boolean;
}

export interface GuardResult {
  allowed: boolean;
  reason?: string;
  missingRoles?: string[];
  missingPermissions?: string[];
}

// ============================================
// Permission Matching
// ============================================

/**
 * Check if a permission matches (supports wildcards)
 */
function matchesPermission(required: string, userPermission: string): boolean {
  // Exact match
  if (required === userPermission) return true;

  // Wildcard matches
  const [reqResource, reqAction] = required.split(':');
  const [userResource, userAction] = userPermission.split(':');

  // Full wildcard
  if (userPermission === '*:*') return true;
  if (userPermission === '*') return true;

  // Resource wildcard (e.g., "orders:*" matches "orders:create")
  if (userResource === reqResource && userAction === '*') return true;

  // Action wildcard (e.g., "*:view" matches "orders:view")
  if (userResource === '*' && userAction === reqAction) return true;

  return false;
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(
  userPermissions: string[],
  requiredPermission: string
): boolean {
  return userPermissions.some(p => matchesPermission(requiredPermission, p));
}

/**
 * Check if user has any of the required permissions
 */
export function hasAnyPermission(
  userPermissions: string[],
  requiredPermissions: string[]
): boolean {
  return requiredPermissions.some(req =>
    userPermissions.some(p => matchesPermission(req, p))
  );
}

/**
 * Check if user has all of the required permissions
 */
export function hasAllPermissions(
  userPermissions: string[],
  requiredPermissions: string[]
): boolean {
  return requiredPermissions.every(req =>
    userPermissions.some(p => matchesPermission(req, p))
  );
}

// ============================================
// Role Matching
// ============================================

/**
 * Check if user has a specific role
 */
export function hasRole(userRoles: string[], requiredRole: string): boolean {
  return userRoles.includes(requiredRole);
}

/**
 * Check if user has any of the required roles
 */
export function hasAnyRole(userRoles: string[], requiredRoles: string[]): boolean {
  return requiredRoles.some(role => userRoles.includes(role));
}

/**
 * Check if user has all of the required roles
 */
export function hasAllRoles(userRoles: string[], requiredRoles: string[]): boolean {
  return requiredRoles.every(role => userRoles.includes(role));
}

// ============================================
// Guard Functions
// ============================================

/**
 * Check access against a guard configuration
 */
export function checkAccess(claims: TokenClaims | null, config: GuardConfig): GuardResult {
  if (!claims) {
    return {
      allowed: false,
      reason: 'Not authenticated',
    };
  }

  const userRoles = claims.roles || [];
  const userPermissions = claims.permissions || [];
  const requireAll = config.requireAll ?? true;

  // Check custom guard first
  if (config.customCheck) {
    const customResult = config.customCheck(claims);
    if (!customResult) {
      return {
        allowed: false,
        reason: 'Custom check failed',
      };
    }
  }

  // Check roles
  if (config.requiredRoles && config.requiredRoles.length > 0) {
    const roleCheck = requireAll
      ? hasAllRoles(userRoles, config.requiredRoles)
      : hasAnyRole(userRoles, config.requiredRoles);

    if (!roleCheck) {
      const missingRoles = config.requiredRoles.filter(r => !userRoles.includes(r));
      return {
        allowed: false,
        reason: 'Insufficient roles',
        missingRoles,
      };
    }
  }

  // Check permissions
  if (config.requiredPermissions && config.requiredPermissions.length > 0) {
    const permCheck = requireAll
      ? hasAllPermissions(userPermissions, config.requiredPermissions)
      : hasAnyPermission(userPermissions, config.requiredPermissions);

    if (!permCheck) {
      const missingPermissions = config.requiredPermissions.filter(
        p => !hasPermission(userPermissions, p)
      );
      return {
        allowed: false,
        reason: 'Insufficient permissions',
        missingPermissions,
      };
    }
  }

  return { allowed: true };
}

/**
 * Create a guard function for a specific configuration
 */
export function createGuard(config: GuardConfig): (claims: TokenClaims | null) => GuardResult {
  return (claims) => checkAccess(claims, config);
}

// ============================================
// Pre-built Guards
// ============================================

export const guards = {
  /**
   * Requires user to be authenticated
   */
  authenticated: createGuard({}),

  /**
   * Requires admin role
   */
  admin: createGuard({
    requiredRoles: ['admin', 'owner'],
    requireAll: false,
  }),

  /**
   * Requires manager role or above
   */
  manager: createGuard({
    requiredRoles: ['manager', 'admin', 'owner'],
    requireAll: false,
  }),

  /**
   * Requires order creation permission
   */
  canCreateOrders: createGuard({
    requiredPermissions: ['orders:create'],
  }),

  /**
   * Requires order approval permission
   */
  canApproveOrders: createGuard({
    requiredPermissions: ['orders:approve'],
  }),

  /**
   * Requires user management permission
   */
  canManageUsers: createGuard({
    requiredPermissions: ['users:create', 'users:edit', 'users:delete'],
    requireAll: false,
  }),

  /**
   * Requires settings access
   */
  canAccessSettings: createGuard({
    requiredPermissions: ['settings:view', 'settings:edit'],
    requireAll: false,
  }),

  /**
   * Requires report access
   */
  canViewReports: createGuard({
    requiredPermissions: ['reports:view'],
  }),
};

// ============================================
// Route Guard Middleware Helper
// ============================================

export interface RouteGuardConfig {
  guard: GuardConfig;
  redirectTo?: string;
  onDenied?: (result: GuardResult) => void;
}

/**
 * Create route guard configuration
 */
export function createRouteGuard(config: RouteGuardConfig) {
  return {
    check: (claims: TokenClaims | null) => checkAccess(claims, config.guard),
    redirectTo: config.redirectTo ?? '/login',
    onDenied: config.onDenied,
  };
}

// ============================================
// React Components & Hooks Guards
// ============================================

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useIdentity, useIsAuthenticated, useAuthState } from '../contexts/identity-context';
import { useRole, RequirePermission, RequireRole } from '../contexts/role-context';
import { useChannel } from '../contexts/channel-context';

export function AuthGuard({ children, fallback = null }: { children: React.ReactNode, fallback?: React.ReactNode }) {
  const isAuthenticated = useIsAuthenticated();
  const authState = useAuthState();
  
  if (authState === 'loading') {
    return null;
  }
  
  return isAuthenticated ? React.createElement(React.Fragment, null, children) : React.createElement(React.Fragment, null, fallback);
}

export function PermissionGuard({ 
  permission, 
  requireAll = false, 
  fallback = null, 
  children 
}: { 
  permission: string | string[]; 
  requireAll?: boolean; 
  fallback?: React.ReactNode; 
  children: React.ReactNode; 
}) {
  return React.createElement(RequirePermission, { permission, requireAll, fallback }, children);
}

export function RoleGuard({ 
  role, 
  requireAll = false, 
  fallback = null, 
  children 
}: { 
  role: string | string[]; 
  requireAll?: boolean; 
  fallback?: React.ReactNode; 
  children: React.ReactNode; 
}) {
  return React.createElement(RequireRole, { role, requireAll, fallback }, children);
}

export function ChannelGuard({ 
  channels, 
  fallback = null, 
  children 
}: { 
  channels: string | string[]; 
  fallback?: React.ReactNode; 
  children: React.ReactNode; 
}) {
  const { channel } = useChannel();
  const allowedChannels = Array.isArray(channels) ? channels : [channels];
  const hasAccess = allowedChannels.includes(channel);
  return hasAccess ? React.createElement(React.Fragment, null, children) : React.createElement(React.Fragment, null, fallback);
}

export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  permission: string | string[],
  fallback: React.ReactNode = null
): React.ComponentType<P> {
  const DisplayName = WrappedComponent.displayName || WrappedComponent.name || 'Component';
  const ComponentWithPermission = (props: P) => {
    return React.createElement(
      PermissionGuard,
      { permission, fallback },
      React.createElement(WrappedComponent, props)
    );
  };
  ComponentWithPermission.displayName = `withPermission(${DisplayName})`;
  return ComponentWithPermission;
}

export function withRole<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  role: string | string[],
  fallback: React.ReactNode = null
): React.ComponentType<P> {
  const DisplayName = WrappedComponent.displayName || WrappedComponent.name || 'Component';
  const ComponentWithRole = (props: P) => {
    return React.createElement(
      RoleGuard,
      { role, fallback },
      React.createElement(WrappedComponent, props)
    );
  };
  ComponentWithRole.displayName = `withRole(${DisplayName})`;
  return ComponentWithRole;
}

export function useAuthGuard(redirectTo = '/login') {
  const isAuthenticated = useIsAuthenticated();
  const authState = useAuthState();
  const router = useRouter();

  useEffect(() => {
    if (authState !== 'loading' && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, authState, router, redirectTo]);

  return { isLoading: authState === 'loading', isAuthenticated };
}

export function usePermissionGuard(permission: string | string[], redirectTo = '/unauthorized') {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useRole();
  const authState = useAuthState();
  const isAuthenticated = useIsAuthenticated();
  const router = useRouter();

  const permissions = Array.isArray(permission) ? permission : [permission];
  const hasAccess = permissions.length === 1
    ? hasPermission(permissions[0])
    : hasAnyPermission(permissions);

  useEffect(() => {
    if (authState !== 'loading') {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (!hasAccess) {
        router.push(redirectTo);
      }
    }
  }, [hasAccess, isAuthenticated, authState, router, redirectTo]);

  return { isLoading: authState === 'loading', hasAccess };
}
