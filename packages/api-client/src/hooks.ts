/**
 * @platform/api-client - React Query Hooks
 * Pre-built hooks for common API operations
 */

'use client';

import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { getApiClient } from './client';
import { queryKeys } from './query-keys';
import { useOrganization } from '@platform/contexts';
import type { 
  Product, 
  ProductSearchResult, 
  ProductSearchParams,
  Category,
  Order,
  Cart,
  CartItem,
  ApiResponse,
  ApiListResponse
} from '@platform/types';

// ============================================
// Catalog Hooks
// ============================================

export function useProducts(
  params?: ProductSearchParams,
  options?: Omit<UseQueryOptions<ApiResponse<ProductSearchResult>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.catalog.products(organizationId || '', params),
    queryFn: () => client.get<ProductSearchResult>('/catalog/products', params as Record<string, unknown>),
    enabled: !!organizationId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

export function useProduct(
  productId: string,
  options?: Omit<UseQueryOptions<ApiResponse<Product>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.catalog.product(organizationId || '', productId),
    queryFn: () => client.get<Product>(`/catalog/products/${productId}`),
    enabled: !!organizationId && !!productId,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCategories(
  options?: Omit<UseQueryOptions<ApiResponse<Category[]>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.catalog.categories(organizationId || ''),
    queryFn: () => client.get<Category[]>('/catalog/categories'),
    enabled: !!organizationId,
    staleTime: 30 * 60 * 1000, // 30 minutes
    ...options,
  });
}

export function useSearchProducts(
  query: string,
  filters?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<ApiResponse<ProductSearchResult>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.catalog.search(organizationId || '', query, filters),
    queryFn: () => client.get<ProductSearchResult>('/catalog/search', { query, ...filters }),
    enabled: !!organizationId && query.length >= 2,
    staleTime: 60 * 1000, // 1 minute
    ...options,
  });
}

// ============================================
// Order Hooks
// ============================================

export function useOrders(
  params?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<ApiListResponse<Order>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId, companyId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.orders.list(organizationId || '', companyId || '', params),
    queryFn: () => client.get<Order[]>('/orders', params as Record<string, string | number | boolean | undefined>) as unknown as Promise<ApiListResponse<Order>>,
    enabled: !!organizationId && !!companyId,
    ...options,
  });
}

export function useOrder(
  orderId: string,
  options?: Omit<UseQueryOptions<ApiResponse<Order>>, 'queryKey' | 'queryFn'>
) {
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => client.get<Order>(`/orders/${orderId}`),
    enabled: !!orderId,
    ...options,
  });
}

export function useCreateOrder(
  options?: UseMutationOptions<ApiResponse<Order>, Error, { cartId: string; [key: string]: unknown }>
) {
  const queryClient = useQueryClient();
  const { organizationId, companyId } = useOrganization();
  const client = getApiClient();

  return useMutation({
    mutationFn: (data) => client.post<Order>('/orders', data),
    onSuccess: () => {
      // Invalidate orders and cart
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.list(organizationId || '', companyId || '') });
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.current(organizationId || '', companyId || '') });
    },
    ...options,
  });
}

// ============================================
// Cart Hooks
// ============================================

export function useCartQuery(
  options?: Omit<UseQueryOptions<ApiResponse<Cart>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId, companyId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.cart.current(organizationId || '', companyId || ''),
    queryFn: () => client.get<Cart>('/cart'),
    enabled: !!organizationId && !!companyId,
    staleTime: 0, // Always fetch fresh
    ...options,
  });
}

export function useAddToCart(
  options?: UseMutationOptions<ApiResponse<Cart>, Error, { productId: string; quantity: number; variantId?: string }>
) {
  const queryClient = useQueryClient();
  const { organizationId, companyId } = useOrganization();
  const client = getApiClient();

  return useMutation({
    mutationFn: (data) => client.post<Cart>('/cart/items', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.cart.current(organizationId || '', companyId || '') 
      });
    },
    ...options,
  });
}

export function useUpdateCartItem(
  options?: UseMutationOptions<ApiResponse<Cart>, Error, { itemId: string; quantity: number }>
) {
  const queryClient = useQueryClient();
  const { organizationId, companyId } = useOrganization();
  const client = getApiClient();

  return useMutation({
    mutationFn: ({ itemId, quantity }) => 
      client.patch<Cart>(`/cart/items/${itemId}`, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.cart.current(organizationId || '', companyId || '') 
      });
    },
    ...options,
  });
}

export function useRemoveCartItem(
  options?: UseMutationOptions<ApiResponse<Cart>, Error, string>
) {
  const queryClient = useQueryClient();
  const { organizationId, companyId } = useOrganization();
  const client = getApiClient();

  return useMutation({
    mutationFn: (itemId) => client.delete<Cart>(`/cart/items/${itemId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.cart.current(organizationId || '', companyId || '') 
      });
    },
    ...options,
  });
}

// ============================================
// Organization Hooks
// ============================================

export function useOrganizationData(
  orgId?: string,
  options?: Omit<UseQueryOptions<ApiResponse<unknown>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId } = useOrganization();
  const client = getApiClient();
  const id = orgId || organizationId;

  return useQuery({
    queryKey: queryKeys.organization.detail(id || ''),
    queryFn: () => client.get(`/organizations/${id}`),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
    ...options,
  });
}

export function useOrganizationCredit(
  options?: Omit<UseQueryOptions<ApiResponse<{ creditLimit: number; currentBalance: number; availableCredit: number }>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.organization.credit(organizationId || ''),
    queryFn: () => client.get<{ creditLimit: number; currentBalance: number; availableCredit: number }>(
      `/organizations/${organizationId}/credit`
    ),
    enabled: !!organizationId,
    staleTime: 60 * 1000, // 1 minute
    ...options,
  });
}

// ============================================
// Vehicle Hooks (Automotive)
// ============================================

export function useVINDecode(
  vin: string,
  options?: Omit<UseQueryOptions<ApiResponse<{ vehicle: unknown; isValid: boolean }>>, 'queryKey' | 'queryFn'>
) {
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.vehicle.decode(vin),
    queryFn: () => client.post<{ vehicle: unknown; isValid: boolean }>('/vehicle/decode', { vin }),
    enabled: vin.length === 17,
    staleTime: Infinity, // VIN decoding result doesn't change
    ...options,
  });
}

export function useVehicleParts(
  vehicleId: string,
  params?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<ApiResponse<ProductSearchResult>>, 'queryKey' | 'queryFn'>
) {
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.vehicle.parts(vehicleId, params),
    queryFn: () => client.get<ProductSearchResult>(`/vehicle/${vehicleId}/parts`, params as Record<string, string | number | boolean | undefined>),
    enabled: !!vehicleId,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useUserGarage(
  userId: string,
  options?: Omit<UseQueryOptions<ApiResponse<unknown[]>>, 'queryKey' | 'queryFn'>
) {
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.vehicle.garage(userId),
    queryFn: () => client.get<unknown[]>(`/users/${userId}/garage`),
    enabled: !!userId,
    ...options,
  });
}

// ============================================
// Document Hooks
// ============================================

export function useInvoices(
  params?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<ApiListResponse<unknown>>, 'queryKey' | 'queryFn'>
) {
  const { organizationId, companyId } = useOrganization();
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.documents.invoices(organizationId || '', companyId || '', params),
    queryFn: () => client.get<unknown[]>('/documents/invoices', params as Record<string, string | number | boolean | undefined>) as unknown as Promise<ApiListResponse<unknown>>,
    enabled: !!organizationId && !!companyId,
    ...options,
  });
}

export function useInvoice(
  invoiceId: string,
  options?: Omit<UseQueryOptions<ApiResponse<unknown>>, 'queryKey' | 'queryFn'>
) {
  const client = getApiClient();

  return useQuery({
    queryKey: queryKeys.documents.invoice(invoiceId),
    queryFn: () => client.get(`/documents/invoices/${invoiceId}`),
    enabled: !!invoiceId,
    ...options,
  });
}
