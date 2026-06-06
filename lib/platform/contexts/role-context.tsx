/**
 * @platform/contexts - Role Context
 * Manages user roles and permissions
 */

'use client';

import React, { createContext, useContext, useMemo, useCallback } from 'react';
import { useIdentity } from './identity-context';
import { useOrganization } from './organization-context';
import type { RoleState, Restriction } from '../types/context';

// ============================================
// Types
// ============================================

interface RoleContextValue extends RoleState {
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  canAccess: (resource: string, action: string) => boolean;
  getRestriction: (type: Restriction['type']) => Restriction | undefined;
}

// ============================================
// Permission Patterns
// ============================================

// Permission format: resource:action[:scope]
// Examples: orders:create, orders:approve:5000, products:edit:own

function matchPermission(required: string, userPermissions: Set<string>): boolean {
  // Direct match
  if (userPermissions.has(required)) return true;

  // Wildcard match (e.g., "orders:*" matches "orders:create")
  const [resource, action] = required.split(':');
  if (userPermissions.has(`${resource}:*`)) return true;
  if (userPermissions.has('*:*')) return true;

  // Check for scoped permissions (e.g., "orders:approve:5000" for amount limits)
  for (const perm of userPermissions) {
    const [permResource, permAction, permScope] = perm.split(':');
    if (permResource === resource && permAction === action) {
      // Has the permission (possibly scoped)
      return true;
    }
  }

  return false;
}

// ============================================
// Default Permissions by Role
// ============================================

const rolePermissions: Record<string, string[]> = {
  owner: ['*:*'],
  admin: [
    'orders:*',
    'products:view',
    'users:*',
    'settings:*',
    'reports:*',
    'invoices:*',
  ],
  manager: [
    'orders:create',
    'orders:view',
    'orders:approve:10000',
    'products:view',
    'users:view',
    'reports:view',
    'invoices:view',
  ],
  buyer: [
    'orders:create',
    'orders:view:own',
    'products:view',
    'cart:*',
  ],
  approver: [
    'orders:view',
    'orders:approve:50000',
  ],
  viewer: [
    'orders:view',
    'products:view',
    'invoices:view',
  ],
  accountant: [
    'invoices:*',
    'reports:view',
    'orders:view',
  ],
};

// ============================================
// Context
// ============================================

const RoleContext = createContext<RoleContextValue | null>(null);

// ============================================
// Provider Props
// ============================================

interface RoleProviderProps {
  children: React.ReactNode;
  additionalPermissions?: string[];
  restrictions?: Restriction[];
}

// ============================================
// Provider
// ============================================

export function RoleProvider({
  children,
  additionalPermissions = [],
  restrictions = [],
}: RoleProviderProps) {
  const { claims } = useIdentity();
  const { membership } = useOrganization();

  const state = useMemo<RoleState>(() => {
    // Collect roles from claims and membership
    const roles: string[] = [];
    const permissions: string[] = [];

    // From JWT claims
    if (claims?.roles) {
      roles.push(...claims.roles);
    }
    if (claims?.permissions) {
      permissions.push(...claims.permissions);
    }

    // From organization membership
    if (membership?.role) {
      roles.push(membership.role);
    }
    if (membership?.permissions) {
      permissions.push(...membership.permissions);
    }

    // Expand role-based permissions
    for (const role of roles) {
      const rolePerms = rolePermissions[role];
      if (rolePerms) {
        permissions.push(...rolePerms);
      }
    }

    // Add any additional permissions
    permissions.push(...additionalPermissions);

    // Deduplicate and create effective permissions set
    const effectivePermissions = new Set([...new Set(permissions)]);

    return {
      roles: [...new Set(roles)],
      permissions: [...new Set(permissions)],
      restrictions,
      effectivePermissions,
    };
  }, [claims, membership, additionalPermissions, restrictions]);

  // ============================================
  // Helper Functions
  // ============================================

  const hasRole = useCallback(
    (role: string): boolean => state.roles.includes(role),
    [state.roles]
  );

  const hasPermission = useCallback(
    (permission: string): boolean => matchPermission(permission, state.effectivePermissions),
    [state.effectivePermissions]
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]): boolean =>
      permissions.some((p) => matchPermission(p, state.effectivePermissions)),
    [state.effectivePermissions]
  );

  const hasAllPermissions = useCallback(
    (permissions: string[]): boolean =>
      permissions.every((p) => matchPermission(p, state.effectivePermissions)),
    [state.effectivePermissions]
  );

  const canAccess = useCallback(
    (resource: string, action: string): boolean => {
      const permission = `${resource}:${action}`;
      return matchPermission(permission, state.effectivePermissions);
    },
    [state.effectivePermissions]
  );

  const getRestriction = useCallback(
    (type: Restriction['type']): Restriction | undefined =>
      state.restrictions.find((r) => r.type === type),
    [state.restrictions]
  );

  // ============================================
  // Context Value
  // ============================================

  const value = useMemo<RoleContextValue>(
    () => ({
      ...state,
      hasRole,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      canAccess,
      getRestriction,
    }),
    [state, hasRole, hasPermission, hasAnyPermission, hasAllPermissions, canAccess, getRestriction]
  );

  return (
    <RoleContext.Provider value={value}>
      {children}
    </RoleContext.Provider>
  );
}

// ============================================
// Hooks
// ============================================

export function useRole(): RoleContextValue {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}

export function useRoles(): string[] {
  const { roles } = useRole();
  return roles;
}

export function usePermissions(): string[] {
  const { permissions } = useRole();
  return permissions;
}

export function useHasRole(role: string): boolean {
  const { hasRole } = useRole();
  return hasRole(role);
}

export function useHasPermission(permission: string): boolean {
  const { hasPermission } = useRole();
  return hasPermission(permission);
}

export function useCanAccess(resource: string, action: string): boolean {
  const { canAccess } = useRole();
  return canAccess(resource, action);
}

// ============================================
// HOC for permission-based rendering
// ============================================

interface RequirePermissionProps {
  permission: string | string[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function RequirePermission({
  permission,
  requireAll = false,
  fallback = null,
  children,
}: RequirePermissionProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useRole();

  const permissions = Array.isArray(permission) ? permission : [permission];
  
  const hasAccess = permissions.length === 1
    ? hasPermission(permissions[0])
    : requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// ============================================
// HOC for role-based rendering
// ============================================

interface RequireRoleProps {
  role: string | string[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function RequireRole({
  role,
  requireAll = false,
  fallback = null,
  children,
}: RequireRoleProps) {
  const { hasRole, roles } = useRole();

  const requiredRoles = Array.isArray(role) ? role : [role];
  
  const hasAccess = requireAll
    ? requiredRoles.every((r) => hasRole(r))
    : requiredRoles.some((r) => hasRole(r));

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
