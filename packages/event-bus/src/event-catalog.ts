/**
 * @platform/event-bus - Event Catalog
 * Typed event definitions for the entire platform
 */

import type { CartContextItem, CartTotals } from '@platform/types';

/**
 * Complete event catalog with typed payloads
 * All events across the platform are defined here for type safety
 */
export interface EventCatalog {
  // ============================================
  // Authentication Events
  // ============================================
  'auth:sign-in-started': void;
  'auth:sign-in-success': { userId: string; email: string };
  'auth:sign-in-failed': { error: string; code?: string };
  'auth:sign-out': { reason?: 'user' | 'session_expired' | 'force' };
  'auth:session-expired': void;
  'auth:token-refreshed': void;
  'auth:token-refresh-failed': { error: string };
  'auth:state-changed': { 
    userId: string | null; 
    authState: 'authenticated' | 'anonymous' | 'loading';
  };
  'auth:mfa-required': { method: 'totp' | 'sms' | 'email' };
  'auth:mfa-verified': void;

  // ============================================
  // Organization Events (B2B)
  // ============================================
  'organization:switching': { from: string | null; to: string };
  'organization:switched': { organizationId: string; organizationName: string };
  'organization:switch-failed': { error: string };
  'organization:data-refreshed': { organizationId: string };
  
  'company:switching': { from: string | null; to: string };
  'company:switched': { companyId: string; companyName: string };
  'company:switch-failed': { error: string };

  'holding:switched': { holdingId: string };

  // ============================================
  // Pricing Events
  // ============================================
  'pricing:context-changed': { 
    priceListId: string; 
    currency: string;
    discountGroupId?: string;
  };
  'pricing:context-invalidated': void;
  'pricing:credit-updated': { 
    creditLimit: number; 
    currentBalance: number;
    availableCredit: number;
  };

  // ============================================
  // Cart Events
  // ============================================
  'cart:item-added': { 
    item: CartContextItem;
    source?: 'pdp' | 'search' | 'quick_add' | 'reorder' | 'ai';
  };
  'cart:item-removed': { itemId: string; sku: string };
  'cart:item-updated': { itemId: string; quantity: number; previousQuantity: number };
  'cart:cleared': { itemCount: number };
  'cart:synced': { items: CartContextItem[]; totals: CartTotals };
  'cart:sync-failed': { error: string };
  'cart:coupon-applied': { code: string; discount: number };
  'cart:coupon-removed': { code: string };
  'cart:coupon-failed': { code: string; error: string };
  'cart:validation-error': { 
    itemId: string; 
    code: string; 
    message: string;
  };

  // ============================================
  // Order Events
  // ============================================
  'order:creating': { cartId: string };
  'order:created': { orderId: string; orderNumber: string; total: number };
  'order:creation-failed': { error: string };
  'order:status-changed': { 
    orderId: string; 
    previousStatus: string; 
    newStatus: string;
  };
  'order:approval-required': { orderId: string; threshold: number };
  'order:approved': { orderId: string; approvedBy: string };
  'order:rejected': { orderId: string; rejectedBy: string; reason: string };

  // ============================================
  // Checkout Events
  // ============================================
  'checkout:started': { cartId: string; itemCount: number };
  'checkout:step-completed': { step: string; nextStep: string };
  'checkout:shipping-selected': { methodId: string; price: number };
  'checkout:payment-selected': { methodId: string };
  'checkout:completed': { orderId: string };
  'checkout:abandoned': { step: string; reason?: string };

  // ============================================
  // Search Events
  // ============================================
  'search:query-changed': { 
    query: string; 
    filters?: Record<string, unknown>;
  };
  'search:results-loaded': { 
    query: string;
    count: number; 
    page: number;
    facets?: Record<string, unknown>;
  };
  'search:filter-applied': { 
    filterType: string; 
    filterValue: string | string[];
  };
  'search:filter-removed': { filterType: string };
  'search:filters-cleared': void;
  'search:suggestion-selected': { 
    suggestion: string; 
    type: 'query' | 'product' | 'category';
  };

  // ============================================
  // Product Events
  // ============================================
  'product:viewed': { 
    productId: string; 
    sku: string; 
    name: string;
    categoryId?: string;
  };
  'product:quick-viewed': { productId: string };
  'product:compared': { productIds: string[] };
  'product:shared': { productId: string; method: string };
  'product:wishlist-added': { productId: string };
  'product:wishlist-removed': { productId: string };

  // ============================================
  // Vehicle Events (Automotive)
  // ============================================
  'vehicle:selected': { 
    vehicleId: string; 
    make: string; 
    model: string; 
    year: number;
  };
  'vehicle:cleared': void;
  'vehicle:vin-decoded': { vin: string; vehicleId: string };
  'vehicle:vin-decode-failed': { vin: string; error: string };
  'vehicle:saved-to-garage': { vehicleId: string };
  'vehicle:removed-from-garage': { vehicleId: string };

  // ============================================
  // Navigation Events
  // ============================================
  'navigation:page-view': { 
    path: string; 
    title: string;
    referrer?: string;
  };
  'navigation:route-changed': { from: string; to: string };
  'navigation:back': void;
  'navigation:modal-opened': { modalId: string };
  'navigation:modal-closed': { modalId: string };
  'navigation:drawer-opened': { drawerId: string };
  'navigation:drawer-closed': { drawerId: string };

  // ============================================
  // UI Events
  // ============================================
  'ui:theme-changed': { theme: 'light' | 'dark' | 'system' };
  'ui:language-changed': { language: string };
  'ui:sidebar-toggled': { isOpen: boolean };
  'ui:notification-shown': { 
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    id?: string;
  };
  'ui:notification-dismissed': { id: string };
  'ui:toast-shown': { message: string; type: string };

  // ============================================
  // AI Agent Events
  // ============================================
  'ai:assistant-opened': void;
  'ai:assistant-closed': void;
  'ai:message-sent': { message: string; agentId: string };
  'ai:response-received': { agentId: string; hasToolCalls: boolean };
  'ai:tool-called': { 
    agentId: string; 
    toolName: string; 
    params: Record<string, unknown>;
  };
  'ai:suggestion-shown': { type: string; context: Record<string, unknown> };
  'ai:suggestion-accepted': { suggestionId: string };
  'ai:suggestion-dismissed': { suggestionId: string };

  // ============================================
  // Analytics / Telemetry Events
  // ============================================
  'analytics:page-view': { 
    path: string; 
    title: string;
    properties?: Record<string, unknown>;
  };
  'analytics:interaction': { 
    action: string; 
    category: string; 
    label?: string;
    value?: number;
  };
  'analytics:conversion': { 
    type: string; 
    value: number;
    currency: string;
    properties?: Record<string, unknown>;
  };
  'analytics:error': { 
    error: string; 
    stack?: string;
    context?: Record<string, unknown>;
  };

  // ============================================
  // Performance Events
  // ============================================
  'performance:lcp': { value: number; element?: string };
  'performance:fid': { value: number };
  'performance:cls': { value: number };
  'performance:ttfb': { value: number };
  'performance:api-latency': { 
    endpoint: string; 
    duration: number;
    status: number;
  };

  // ============================================
  // Offline / Sync Events
  // ============================================
  'offline:status-changed': { isOnline: boolean };
  'offline:sync-started': void;
  'offline:sync-completed': { syncedItems: number };
  'offline:sync-failed': { error: string };
  'offline:queue-updated': { pendingItems: number };

  // ============================================
  // MFE Communication Events
  // ============================================
  'mfe:loaded': { mfeName: string; version: string };
  'mfe:load-failed': { mfeName: string; error: string };
  'mfe:unloaded': { mfeName: string };
  'mfe:context-requested': { mfeName: string };
  'mfe:context-provided': { mfeName: string };

  // ============================================
  // Shell Events
  // ============================================
  'shell:ready': void;
  'shell:context-updated': { contextType: string };
  'shell:error': { error: string; recoverable: boolean };

  // ============================================
  // Platform Events
  // ============================================
  'platform:initialized': { channel: string; timestamp: number };
  'platform:shutdown': { timestamp: number };
}

/**
 * Type helper to extract payload type for an event
 */
export type EventPayload<K extends keyof EventCatalog> = EventCatalog[K];

/**
 * Event with metadata
 */
export interface PlatformEvent<K extends keyof EventCatalog = keyof EventCatalog> {
  type: K;
  payload: EventPayload<K>;
  timestamp: number;
  source?: string;
  correlationId?: string;
}

/**
 * Events that should be broadcast across tabs
 */
export const BROADCAST_EVENTS: (keyof EventCatalog)[] = [
  'auth:session-expired',
  'auth:token-refreshed',
  'auth:sign-out',
  'auth:state-changed',
  'organization:switched',
  'company:switched',
  'pricing:context-changed',
  'cart:synced',
  'cart:cleared',
  'offline:status-changed',
  'ui:theme-changed',
  'ui:language-changed',
];

/**
 * Events that should be logged for analytics
 */
export const ANALYTICS_EVENTS: (keyof EventCatalog)[] = [
  'auth:sign-in-success',
  'auth:sign-out',
  'cart:item-added',
  'cart:item-removed',
  'order:created',
  'checkout:started',
  'checkout:completed',
  'checkout:abandoned',
  'search:query-changed',
  'product:viewed',
  'vehicle:selected',
  'ai:message-sent',
  'ai:tool-called',
];
