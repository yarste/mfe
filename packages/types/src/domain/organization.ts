/**
 * @platform/types - Organization Domain Types
 * B2B organization hierarchy: Holding -> Organization -> Company
 */

export interface Holding {
  id: string;
  name: string;
  code: string;
  logo?: string;
  status: OrganizationStatus;
  organizations: Organization[];
  settings: HoldingSettings;
  createdAt: string;
  updatedAt: string;
}

export interface HoldingSettings {
  allowCrossOrgOrders: boolean;
  centralizedBilling: boolean;
  sharedCatalog: boolean;
  brandingEnabled: boolean;
}

export interface Organization {
  id: string;
  holdingId: string | null;
  name: string;
  code: string;
  logo?: string;
  taxId: string;
  legalName: string;
  legalAddress: Address;
  billingAddress: Address;
  status: OrganizationStatus;
  companies: Company[];
  settings: OrganizationSettings;
  creditLimit: number;
  currentBalance: number;
  paymentTerms: PaymentTerms;
  priceListId: string;
  discountGroupId?: string;
  salesRepId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationSettings {
  requireOrderApproval: boolean;
  orderApprovalThreshold: number;
  allowSplitShipments: boolean;
  defaultShippingMethod: string;
  defaultPaymentMethod: string;
  autoReorderEnabled: boolean;
  budgetTrackingEnabled: boolean;
  monthlyBudget?: number;
}

export interface Company {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  type: CompanyType;
  address: Address;
  status: OrganizationStatus;
  contactPerson?: ContactPerson;
  priceListId?: string; // Override organization price list
  discountGroupId?: string;
  settings: CompanySettings;
  createdAt: string;
  updatedAt: string;
}

export type CompanyType = 'headquarters' | 'branch' | 'warehouse' | 'store' | 'office';

export interface CompanySettings {
  canPlaceOrders: boolean;
  canViewInvoices: boolean;
  canManageUsers: boolean;
  orderApprovalRequired: boolean;
  deliveryInstructions?: string;
}

export interface Address {
  id?: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
  label?: string;
}

export interface ContactPerson {
  name: string;
  email: string;
  phone?: string;
  position?: string;
}

export interface PaymentTerms {
  type: 'prepaid' | 'net' | 'cod' | 'credit';
  netDays?: number;
  earlyPaymentDiscount?: number;
  earlyPaymentDays?: number;
}

export type OrganizationStatus = 'active' | 'inactive' | 'pending' | 'suspended' | 'closed';

// Organization membership for users
export interface OrganizationMembership {
  userId: string;
  organizationId: string;
  companyIds: string[]; // Companies user has access to
  role: OrganizationRole;
  permissions: string[];
  isDefault: boolean;
  joinedAt: string;
}

export type OrganizationRole = 
  | 'owner'
  | 'admin'
  | 'manager'
  | 'buyer'
  | 'approver'
  | 'viewer'
  | 'accountant';
