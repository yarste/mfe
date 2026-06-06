/**
 * @platform/types - Context Types
 * Application context types for Shell-MFE communication
 */

import type { User, UserPreferences } from './domain/user';
import type { Organization, Company, OrganizationMembership, OrganizationRole } from './domain/organization';
import type { Cart, CartTotals } from './domain/order';

// Identity Context
export interface IdentityState {
  userId: string | null;
  email: string | null;
  name: string | null;
  avatar: string | null;
  authState: AuthState;
  user: User | null;
  preferences: UserPreferences | null;
  claims: TokenClaims | null;
}

export type AuthState = 'loading' | 'authenticated' | 'anonymous' | 'error';

export interface TokenClaims {
  sub: string;
  email: string;
  name: string;
  iss: string;
  aud: string[];
  exp: number;
  iat: number;
  channel: ChannelType;
  organizations: TokenOrganization[];
  roles: string[];
  permissions: string[];
}

export interface TokenOrganization {
  id: string;
  holdingId?: string;
  name: string;
  role: OrganizationRole;
  companies: Array<{
    id: string;
    name: string;
    priceListId: string;
  }>;
}

// Channel Context
export type ChannelType = 'B2B' | 'B2C' | 'AGENT';

export interface ChannelState {
  channel: ChannelType;
  capabilities: ChannelCapabilities;
  featureFlags: Record<string, boolean>;
}

export interface ChannelCapabilities {
  hasOrganizations: boolean;
  hasPriceTiers: boolean;
  hasOrderApproval: boolean;
  hasCredit: boolean;
  hasQuotes: boolean;
  hasReturns: boolean;
  hasBulkOrdering: boolean;
  hasVehicleLookup: boolean;
  hasAIAssistant: boolean;
  hasOfflineMode: boolean;
}

export const B2B_CAPABILITIES: ChannelCapabilities = {
  hasOrganizations: true,
  hasPriceTiers: true,
  hasOrderApproval: true,
  hasCredit: true,
  hasQuotes: true,
  hasReturns: true,
  hasBulkOrdering: true,
  hasVehicleLookup: true,
  hasAIAssistant: true,
  hasOfflineMode: true,
};

export const B2C_CAPABILITIES: ChannelCapabilities = {
  hasOrganizations: false,
  hasPriceTiers: false,
  hasOrderApproval: false,
  hasCredit: false,
  hasQuotes: false,
  hasReturns: true,
  hasBulkOrdering: false,
  hasVehicleLookup: true,
  hasAIAssistant: true,
  hasOfflineMode: false,
};

// Organization Context
export interface OrganizationState {
  holdingId: string | null;
  organizationId: string | null;
  companyId: string | null;
  holding: {
    id: string;
    name: string;
  } | null;
  organization: Organization | null;
  company: Company | null;
  companies: Company[];
  membership: OrganizationMembership | null;
  isHoldingAdmin: boolean;
  isOrgAdmin: boolean;
  canSwitchOrganization: boolean;
  canSwitchCompany: boolean;
}

// Pricing Context
export interface PricingState {
  priceListId: string | null;
  priceListName: string | null;
  currency: string;
  currencySymbol: string;
  locale: string;
  taxRate: number;
  showPricesWithTax: boolean;
  discountGroupId: string | null;
  discountRules: DiscountRule[];
  creditLimit: number | null;
  currentBalance: number | null;
  availableCredit: number | null;
  paymentTerms: {
    type: string;
    netDays?: number;
  } | null;
}

export interface DiscountRule {
  id: string;
  type: 'category' | 'brand' | 'product' | 'order_total' | 'quantity';
  targetId?: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minQuantity?: number;
  minOrderTotal?: number;
  validFrom?: string;
  validTo?: string;
}

// Role Context
export interface RoleState {
  roles: string[];
  permissions: string[];
  restrictions: Restriction[];
  effectivePermissions: Set<string>;
}

export interface Restriction {
  type: 'order_limit' | 'category_access' | 'brand_access' | 'feature_access';
  value: unknown;
}

// Cart Context
export interface CartState {
  items: CartContextItem[];
  totals: CartTotals;
  itemCount: number;
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  pendingSync: boolean;
  errors: CartError[];
}

export interface CartContextItem {
  id: string;
  productId: string;
  variantId?: string;
  sku: string;
  name: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  total: number;
  inStock: boolean;
  maxQuantity?: number;
}

export interface CartError {
  itemId?: string;
  code: string;
  message: string;
}

// Full Context Snapshot (for MFE bridge)
export interface ContextSnapshot {
  identity: IdentityState;
  channel: ChannelState;
  organization: OrganizationState;
  pricing: PricingState;
  role: RoleState;
  cart: CartState;
  timestamp: number;
}

// Context Actions
export interface IdentityActions {
  signIn: (credentials: SignInCredentials) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<User>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<UserPreferences>;
}

export interface OrganizationActions {
  switchOrganization: (organizationId: string) => Promise<void>;
  switchCompany: (companyId: string) => Promise<void>;
  refreshOrganization: () => Promise<void>;
}

export interface CartActions {
  addItem: (item: AddToCartInput) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clear: () => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: (code: string) => Promise<void>;
  syncWithServer: () => Promise<void>;
}

// Input types
export interface SignInCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
  mfaCode?: string;
}

export interface AuthResult {
  success: boolean;
  user?: User;
  requiresMfa?: boolean;
  error?: string;
}

export interface AddToCartInput {
  productId: string;
  variantId?: string;
  quantity: number;
  metadata?: Record<string, unknown>;
}
