/**
 * @platform/api-client - Query Keys
 * Centralized query key management for TanStack Query
 */

// ============================================
// Query Key Factory
// ============================================

export const queryKeys = {
  // ============================================
  // Catalog
  // ============================================
  catalog: {
    all: ['catalog'] as const,
    
    products: (orgId: string, params?: Record<string, unknown>) =>
      ['catalog', 'products', orgId, params] as const,
    
    product: (orgId: string, productId: string) =>
      ['catalog', 'product', orgId, productId] as const,
    
    categories: (orgId: string) =>
      ['catalog', 'categories', orgId] as const,
    
    category: (orgId: string, categoryId: string) =>
      ['catalog', 'category', orgId, categoryId] as const,
    
    brands: (orgId: string) =>
      ['catalog', 'brands', orgId] as const,
    
    search: (orgId: string, query: string, filters?: Record<string, unknown>) =>
      ['catalog', 'search', orgId, query, filters] as const,
    
    suggestions: (orgId: string, query: string) =>
      ['catalog', 'suggestions', orgId, query] as const,
  },

  // ============================================
  // Orders
  // ============================================
  orders: {
    all: ['orders'] as const,
    
    list: (orgId: string, companyId: string, params?: Record<string, unknown>) =>
      ['orders', 'list', orgId, companyId, params] as const,
    
    detail: (orderId: string) =>
      ['orders', 'detail', orderId] as const,
    
    items: (orderId: string) =>
      ['orders', 'items', orderId] as const,
    
    history: (orderId: string) =>
      ['orders', 'history', orderId] as const,
    
    pending: (orgId: string, companyId: string) =>
      ['orders', 'pending', orgId, companyId] as const,
    
    approvals: (userId: string) =>
      ['orders', 'approvals', userId] as const,
  },

  // ============================================
  // Cart
  // ============================================
  cart: {
    all: ['cart'] as const,
    
    current: (orgId: string, companyId: string) =>
      ['cart', 'current', orgId, companyId] as const,
    
    totals: (orgId: string, companyId: string) =>
      ['cart', 'totals', orgId, companyId] as const,
    
    validation: (orgId: string, companyId: string) =>
      ['cart', 'validation', orgId, companyId] as const,
  },

  // ============================================
  // Checkout
  // ============================================
  checkout: {
    all: ['checkout'] as const,
    
    session: (sessionId: string) =>
      ['checkout', 'session', sessionId] as const,
    
    shippingMethods: (orgId: string, companyId: string) =>
      ['checkout', 'shipping-methods', orgId, companyId] as const,
    
    paymentMethods: (orgId: string, companyId: string) =>
      ['checkout', 'payment-methods', orgId, companyId] as const,
  },

  // ============================================
  // User
  // ============================================
  user: {
    all: ['user'] as const,
    
    profile: (userId: string) =>
      ['user', 'profile', userId] as const,
    
    preferences: (userId: string) =>
      ['user', 'preferences', userId] as const,
    
    sessions: (userId: string) =>
      ['user', 'sessions', userId] as const,
    
    addresses: (userId: string) =>
      ['user', 'addresses', userId] as const,
  },

  // ============================================
  // Organization
  // ============================================
  organization: {
    all: ['organization'] as const,
    
    detail: (orgId: string) =>
      ['organization', 'detail', orgId] as const,
    
    companies: (orgId: string) =>
      ['organization', 'companies', orgId] as const,
    
    company: (companyId: string) =>
      ['organization', 'company', companyId] as const,
    
    members: (orgId: string) =>
      ['organization', 'members', orgId] as const,
    
    pricing: (orgId: string, companyId: string) =>
      ['organization', 'pricing', orgId, companyId] as const,
    
    credit: (orgId: string) =>
      ['organization', 'credit', orgId] as const,
  },

  // ============================================
  // Documents
  // ============================================
  documents: {
    all: ['documents'] as const,
    
    invoices: (orgId: string, companyId: string, params?: Record<string, unknown>) =>
      ['documents', 'invoices', orgId, companyId, params] as const,
    
    invoice: (invoiceId: string) =>
      ['documents', 'invoice', invoiceId] as const,
    
    exports: (orgId: string, companyId: string) =>
      ['documents', 'exports', orgId, companyId] as const,
  },

  // ============================================
  // Vehicle (Automotive)
  // ============================================
  vehicle: {
    all: ['vehicle'] as const,
    
    decode: (vin: string) =>
      ['vehicle', 'decode', vin] as const,
    
    search: (make: string, model?: string, year?: number) =>
      ['vehicle', 'search', make, model, year] as const,
    
    parts: (vehicleId: string, params?: Record<string, unknown>) =>
      ['vehicle', 'parts', vehicleId, params] as const,
    
    garage: (userId: string) =>
      ['vehicle', 'garage', userId] as const,
  },

  // ============================================
  // Analytics
  // ============================================
  analytics: {
    all: ['analytics'] as const,
    
    dashboard: (orgId: string, period: string) =>
      ['analytics', 'dashboard', orgId, period] as const,
    
    sales: (orgId: string, params?: Record<string, unknown>) =>
      ['analytics', 'sales', orgId, params] as const,
    
    products: (orgId: string, params?: Record<string, unknown>) =>
      ['analytics', 'products', orgId, params] as const,
    
    customers: (orgId: string, params?: Record<string, unknown>) =>
      ['analytics', 'customers', orgId, params] as const,
  },

  // ============================================
  // Content
  // ============================================
  content: {
    all: ['content'] as const,
    
    articles: (params?: Record<string, unknown>) =>
      ['content', 'articles', params] as const,
    
    article: (articleId: string) =>
      ['content', 'article', articleId] as const,
    
    trainings: (params?: Record<string, unknown>) =>
      ['content', 'trainings', params] as const,
    
    training: (trainingId: string) =>
      ['content', 'training', trainingId] as const,
  },
};

// ============================================
// Query Key Helpers
// ============================================

export type QueryKeyType = typeof queryKeys;

/**
 * Invalidate all queries matching a prefix
 */
export function getInvalidationKeys(
  domain: keyof QueryKeyType,
  type?: string
): readonly unknown[] {
  const domainKeys = queryKeys[domain];
  
  if (!type) {
    return domainKeys.all;
  }

  return domainKeys.all;
}

/**
 * Check if a query key matches a pattern
 */
export function matchesQueryKey(
  queryKey: readonly unknown[],
  pattern: readonly unknown[]
): boolean {
  if (pattern.length > queryKey.length) return false;
  
  return pattern.every((part, index) => {
    if (part === undefined) return true;
    return queryKey[index] === part;
  });
}
