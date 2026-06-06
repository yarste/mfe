/**
 * @platform/contexts - Main Export
 */

// Identity Context
export {
  IdentityProvider,
  useIdentity,
  useUser,
  useAuthState,
  useIsAuthenticated,
  useUserId,
} from './identity-context';

// Channel Context
export {
  ChannelProvider,
  useChannel,
  useChannelType,
  useCapabilities,
  useHasCapability,
  useIsB2B,
  useIsB2C,
  useFeatureFlag,
} from './channel-context';

// Organization Context
export {
  OrganizationProvider,
  useOrganization,
  useOrganizationId,
  useCompanyId,
  useCompanies,
  useActiveCompany,
  useCanSwitchOrganization,
  useCanSwitchCompany,
  useIsOrgAdmin,
} from './organization-context';

// Pricing Context
export {
  PricingProvider,
  usePricing,
  useCurrency,
  useFormatPrice,
  useCreditInfo,
} from './pricing-context';

// Cart Context
export {
  CartProvider,
  useCart,
  useCartActions,
  useCartItems,
  useCartTotals,
  useCartItemCount,
  useIsCartEmpty,
  useAddToCart,
  useCartStore,
} from './cart-context';

// Role Context
export {
  RoleProvider,
  useRole,
  useRoles,
  usePermissions,
  useHasRole,
  useHasPermission,
  useCanAccess,
  RequirePermission,
  RequireRole,
} from './role-context';

// Context Bridge
export {
  contextBridge,
  useContextBridge,
  useRequiredContextBridge,
  useIsInMFE,
  ContextBridgeProvider,
} from './context-bridge';

// Re-export types
export type {
  IdentityState,
  ChannelState,
  ChannelType,
  ChannelCapabilities,
  OrganizationState,
  PricingState,
  RoleState,
  CartState,
  ContextSnapshot,
  AuthState,
  TokenClaims,
} from '../types/context';
