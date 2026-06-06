/**
 * @platform/types - Main Export
 * Centralized type exports for the platform
 */

// Domain types
export * from './domain/user';
export * from './domain/organization';
export * from './domain/product';
export * from './domain/order';

// Context types
export * from './context';

// API types
export * from './api';

// Event types (imported from event-bus package)
export type { EventCatalog, EventPayload } from '../event-bus/event-catalog';

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Nullable<T> = T | null;

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type ValueOf<T> = T[keyof T];

export type ArrayElement<T> = T extends (infer U)[] ? U : never;

// ID types for type safety
export type UserId = string & { readonly __brand: 'UserId' };
export type OrganizationId = string & { readonly __brand: 'OrganizationId' };
export type CompanyId = string & { readonly __brand: 'CompanyId' };
export type ProductId = string & { readonly __brand: 'ProductId' };
export type OrderId = string & { readonly __brand: 'OrderId' };
export type CartId = string & { readonly __brand: 'CartId' };

// Helper to create branded IDs
export const createUserId = (id: string): UserId => id as UserId;
export const createOrganizationId = (id: string): OrganizationId => id as OrganizationId;
export const createCompanyId = (id: string): CompanyId => id as CompanyId;
export const createProductId = (id: string): ProductId => id as ProductId;
export const createOrderId = (id: string): OrderId => id as OrderId;
export const createCartId = (id: string): CartId => id as CartId;

// Result type for operations
export type Result<T, E = Error> = 
  | { success: true; data: T }
  | { success: false; error: E };

export const ok = <T>(data: T): Result<T, never> => ({ success: true, data });
export const err = <E>(error: E): Result<never, E> => ({ success: false, error });
