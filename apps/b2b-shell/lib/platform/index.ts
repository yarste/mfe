/**
 * @platform - Enterprise Distribution Platform Foundation
 *
 * Backward-compatible re-export barrel.
 * All symbols now come from workspace packages (@platform/*).
 *
 * @example
 * ```tsx
 * // Recommended: import directly from packages for tree-shaking
 * import { useIdentity } from '@platform/contexts';
 * import { eventBus } from '@platform/event-bus';
 *
 * // Legacy: import everything from the shell barrel (still works)
 * import { useIdentity, eventBus } from '@/lib/platform';
 * ```
 */

// ============================================================================
// Types
// ============================================================================
export * from '@platform/types';

// ============================================================================
// Event Bus
// ============================================================================
export {
  eventBus,
  EventBus,
  useEventSubscription,
  useEventEmit as useEventEmitter,
  useEventBus,
  type EventCatalog,
  type EventPayload,
} from '@platform/event-bus';

// ============================================================================
// Contexts
// ============================================================================
export {
  // Identity
  IdentityProvider,
  useIdentity,
  useAuthState,

  // Channel
  ChannelProvider,
  useChannel,

  // Organization
  OrganizationProvider,
  useOrganization,
  useCompanies,

  // Pricing
  PricingProvider,
  usePricing,

  // Cart
  CartProvider,
  useCart,
  useCartActions,
  useCartTotals,

  // Role
  RoleProvider,
  useRole,
  usePermissions,
  useHasPermission,
  useHasRole,

  // Context Bridge (for MFE integration)
  ContextBridgeProvider,
  useContextBridge,
  contextBridge,
} from '@platform/contexts';

// Re-export PlatformProvider from the local provider (shell-specific)
export { PlatformProvider, usePlatform } from './provider';

// ============================================================================
// Auth
// ============================================================================
export {
  // Token management
  tokenStorage,
  TokenStorage,

  // JWT utilities
  decodeToken,
  isTokenExpired,
  getTokenExpiryTime,
  extractClaims,

  // Auth service
  authService,
  AuthService,

  // Guards
  AuthGuard,
  PermissionGuard,
  RoleGuard,
  ChannelGuard,
  withAuth,
  withPermission,
  withRole,

  // Hooks
  useAuthGuard,
  usePermissionGuard,

  // Middleware helpers
  createAuthMiddleware,
  verifyTokenEdge,
} from '@platform/auth';

// ============================================================================
// API Client
// ============================================================================
export {
  // Client
  ApiClient,
  createApiClient,

  // Query configuration
  queryClient,
  queryKeys,
  QueryProvider,

  // Hooks
  useProducts,
  useProduct,
  useCategories,
  useOrders,
  useOrder,
  useCreateOrder,
} from '@platform/api-client';

// ============================================================================
// Utility re-exports
// ============================================================================
export { v4 as uuid } from 'uuid';
