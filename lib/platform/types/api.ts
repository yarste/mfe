/**
 * @platform/types - API Types
 * API request/response types and contracts
 */

// Base API types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: ApiMeta;
  errors?: ApiError[];
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
  errors?: ApiError[];
}

export interface ApiMeta {
  requestId: string;
  timestamp: string;
  duration?: number;
}

export interface PaginationMeta extends ApiMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  field?: string;
  details?: Record<string, unknown>;
}

// Request config
export interface RequestConfig {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  timeout?: number;
  retries?: number;
  cache?: RequestCache;
  signal?: AbortSignal;
}

export type RequestCache = 'default' | 'no-store' | 'reload' | 'no-cache' | 'force-cache';

// Auth API
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
  captchaToken?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  tokenType: 'Bearer';
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export interface RefreshTokenRequest {
  refreshToken?: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  expiresIn: number;
}

// Catalog API
export interface GetProductsRequest {
  query?: string;
  categoryId?: string;
  brandIds?: string[];
  priceMin?: number;
  priceMax?: number;
  inStock?: boolean;
  attributes?: Record<string, string[]>;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface GetProductResponse {
  product: import('./domain/product').Product;
  relatedProducts: import('./domain/product').Product[];
  breadcrumbs: Breadcrumb[];
}

export interface Breadcrumb {
  id: string;
  name: string;
  slug: string;
  url: string;
}

// Cart API
export interface AddToCartRequest {
  productId: string;
  variantId?: string;
  quantity: number;
  metadata?: Record<string, unknown>;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface ApplyCouponRequest {
  code: string;
}

export interface CartSyncRequest {
  items: Array<{
    productId: string;
    variantId?: string;
    quantity: number;
  }>;
  appliedCoupons?: string[];
}

export interface CartSyncResponse {
  cart: import('./domain/order').Cart;
  validationErrors: Array<{
    itemId: string;
    code: string;
    message: string;
  }>;
}

// Order API
export interface CreateOrderRequest {
  cartId: string;
  shippingAddressId?: string;
  shippingAddress?: import('./domain/order').OrderAddress;
  billingAddressId?: string;
  billingAddress?: import('./domain/order').OrderAddress;
  shippingMethodId: string;
  paymentMethodId: string;
  purchaseOrderNumber?: string;
  costCenter?: string;
  projectCode?: string;
  notes?: string;
}

export interface GetOrdersRequest {
  status?: string[];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// Organization API
export interface GetOrganizationResponse {
  organization: import('./domain/organization').Organization;
  companies: import('./domain/organization').Company[];
  membership: import('./domain/organization').OrganizationMembership;
}

export interface SwitchContextRequest {
  organizationId?: string;
  companyId?: string;
}

export interface SwitchContextResponse {
  organization: import('./domain/organization').Organization | null;
  company: import('./domain/organization').Company | null;
  pricing: {
    priceListId: string;
    currency: string;
    discountGroupId?: string;
  };
}

// Search API
export interface SearchRequest {
  query: string;
  type?: 'products' | 'categories' | 'brands' | 'all';
  limit?: number;
  context?: {
    categoryId?: string;
    vehicleId?: string;
  };
}

export interface SearchSuggestionsResponse {
  suggestions: SearchSuggestion[];
  products: ProductSuggestion[];
  categories: CategorySuggestion[];
}

export interface SearchSuggestion {
  text: string;
  highlightedText: string;
  type: 'query' | 'category' | 'brand';
}

export interface ProductSuggestion {
  id: string;
  name: string;
  sku: string;
  image?: string;
  price: number;
  url: string;
}

export interface CategorySuggestion {
  id: string;
  name: string;
  path: string;
  productCount: number;
  url: string;
}

// Vehicle API (automotive domain)
export interface VINDecodeRequest {
  vin: string;
}

export interface VINDecodeResponse {
  vin: string;
  isValid: boolean;
  vehicle?: DecodedVehicle;
  errors?: string[];
}

export interface DecodedVehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  engine?: string;
  transmission?: string;
  bodyType?: string;
  trim?: string;
  doors?: number;
  driveType?: string;
}

export interface GetVehiclePartsRequest {
  vehicleId: string;
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
}
