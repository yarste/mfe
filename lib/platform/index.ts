/**
 * @platform - Enterprise Distribution Platform Foundation
 * 
 * This is the main entry point for all platform infrastructure.
 * Import from here for convenience, or from specific packages for tree-shaking.
 * 
 * @example
 * ```tsx
 * import { useIdentity, useOrganization, eventBus } from '@/lib/platform';
 * ```
 */

// ============================================================================
// Types
// ============================================================================
export * from './types';

// ============================================================================
// Event Bus
// ============================================================================
export {
  eventBus,
  EventBus,
  useEventSubscription,
  useEventEmitter,
  useEventBus,
  type EventPayload,
} from './event-bus';

// Re-export event catalog for type-safe event handling
export { EventCatalog } from './event-bus/event-catalog';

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
  usePrice,
  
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
  
  // Combined provider
  PlatformProvider,
} from './contexts';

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
} from './auth';

// ============================================================================
// API Client
// ============================================================================
export {
  // Client
  apiClient,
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
  useSearch,
  useOrders,
  useOrder,
  useCreateOrder,
  useUpdateOrder,
  useCancelOrder,
  useDocuments,
  useDocument,
  
  // Optimistic updates
  useOptimisticMutation,
} from './api-client';

// ============================================================================
// Utility re-exports
// ============================================================================
export { v4 as uuid } from 'uuid';
