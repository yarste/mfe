/**
 * @platform/types - Order Domain Types
 * Order, Cart, and Checkout types
 */

export interface Order {
  id: string;
  orderNumber: string;
  channel: 'B2B' | 'B2C' | 'AGENT';
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  
  // Customer info
  customerId: string;
  customerEmail: string;
  customerName: string;
  organizationId?: string;
  companyId?: string;
  
  // Addresses
  billingAddress: OrderAddress;
  shippingAddress: OrderAddress;
  
  // Items
  items: OrderItem[];
  
  // Pricing
  currency: string;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  taxTotal: number;
  total: number;
  
  // Discounts & promotions
  appliedDiscounts: AppliedDiscount[];
  couponCodes: string[];
  
  // Shipping
  shippingMethod: ShippingMethod;
  requestedDeliveryDate?: string;
  
  // Payment
  paymentMethod: PaymentMethod;
  paymentDetails?: PaymentDetails;
  
  // B2B specific
  purchaseOrderNumber?: string;
  costCenter?: string;
  projectCode?: string;
  approvalStatus?: ApprovalStatus;
  approvalHistory?: ApprovalHistoryEntry[];
  
  // Notes
  customerNotes?: string;
  internalNotes?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  
  // Related
  invoiceIds?: string[];
  shipmentIds?: string[];
  returnIds?: string[];
}

export type OrderStatus = 
  | 'draft'
  | 'pending'
  | 'pending_approval'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 
  | 'pending'
  | 'authorized'
  | 'paid'
  | 'partially_paid'
  | 'refunded'
  | 'partially_refunded'
  | 'failed'
  | 'cancelled';

export type FulfillmentStatus = 
  | 'unfulfilled'
  | 'partially_fulfilled'
  | 'fulfilled'
  | 'returned'
  | 'partially_returned';

export type ApprovalStatus = 
  | 'not_required'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'escalated';

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  sku: string;
  name: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  tax: number;
  total: number;
  fulfillmentStatus: FulfillmentStatus;
  fulfilledQuantity: number;
  returnedQuantity: number;
  notes?: string;
  metadata?: Record<string, unknown>;
}

export interface OrderAddress {
  firstName: string;
  lastName: string;
  company?: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface AppliedDiscount {
  id: string;
  type: 'coupon' | 'promotion' | 'tier_price' | 'customer_group' | 'manual';
  code?: string;
  name: string;
  description?: string;
  discountType: 'percentage' | 'fixed' | 'free_shipping';
  value: number;
  appliedAmount: number;
  conditions?: string[];
}

export interface ShippingMethod {
  id: string;
  code: string;
  name: string;
  description?: string;
  carrier?: string;
  estimatedDays?: number;
  price: number;
  freeShippingThreshold?: number;
}

export interface PaymentMethod {
  id: string;
  code: string;
  name: string;
  type: 'card' | 'bank_transfer' | 'invoice' | 'credit' | 'wallet' | 'cod';
  icon?: string;
}

export interface PaymentDetails {
  transactionId?: string;
  gatewayResponse?: Record<string, unknown>;
  cardLastFour?: string;
  cardBrand?: string;
}

export interface ApprovalHistoryEntry {
  action: 'submitted' | 'approved' | 'rejected' | 'escalated' | 'comment';
  userId: string;
  userName: string;
  timestamp: string;
  comment?: string;
  threshold?: number;
}

// Cart types
export interface Cart {
  id: string;
  customerId?: string;
  sessionId?: string;
  organizationId?: string;
  companyId?: string;
  channel: 'B2B' | 'B2C';
  items: CartItem[];
  totals: CartTotals;
  appliedCoupons: string[];
  appliedPromotions: AppliedDiscount[];
  shippingAddress?: OrderAddress;
  billingAddress?: OrderAddress;
  shippingMethod?: ShippingMethod;
  paymentMethod?: PaymentMethod;
  notes?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  sku: string;
  name: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  discount: number;
  tax: number;
  total: number;
  maxQuantity?: number;
  minQuantity?: number;
  inStock: boolean;
  availableQuantity: number;
  errors?: CartItemError[];
  metadata?: Record<string, unknown>;
}

export interface CartItemError {
  code: 'out_of_stock' | 'insufficient_stock' | 'min_quantity' | 'max_quantity' | 'price_changed' | 'unavailable';
  message: string;
  data?: Record<string, unknown>;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  itemCount: number;
  currency: string;
  savingsTotal: number;
}

// Checkout types
export interface CheckoutSession {
  id: string;
  cartId: string;
  step: CheckoutStep;
  completedSteps: CheckoutStep[];
  shippingAddress?: OrderAddress;
  billingAddress?: OrderAddress;
  sameAsShipping: boolean;
  shippingMethod?: ShippingMethod;
  availableShippingMethods: ShippingMethod[];
  paymentMethod?: PaymentMethod;
  availablePaymentMethods: PaymentMethod[];
  purchaseOrderNumber?: string;
  notes?: string;
  totals: CartTotals;
  validationErrors: ValidationError[];
  createdAt: string;
  expiresAt: string;
}

export type CheckoutStep = 
  | 'cart'
  | 'shipping_address'
  | 'shipping_method'
  | 'payment'
  | 'review'
  | 'complete';

export interface ValidationError {
  field: string;
  code: string;
  message: string;
}

// Invoice types
export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  organizationId?: string;
  companyId?: string;
  status: InvoiceStatus;
  billingAddress: OrderAddress;
  items: InvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  currency: string;
  issueDate: string;
  dueDate: string;
  paidAt?: string;
  paymentTerms: string;
  notes?: string;
  documentUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled' | 'refunded';

export interface InvoiceItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  tax: number;
  total: number;
}
