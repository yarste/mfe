/**
 * @platform/api-client - Main Export
 */

// Core client
export {
  ApiClient,
  createApiClient,
  getApiClient,
  type ClientConfig,
  type RequestInterceptor,
  type ResponseInterceptor,
} from './client';

// Interceptors
export {
  authInterceptor,
  createContextInterceptor,
  retryInterceptor,
  telemetryInterceptor,
  errorHandlingInterceptor,
  createUnauthorizedHandler,
  createCacheInterceptor,
  getCachedResponse,
  invalidateCache,
} from './interceptors';

// Query keys
export { queryKeys, getInvalidationKeys, matchesQueryKey } from './query-keys';

// Hooks
export {
  useProducts,
  useProduct,
  useCategories,
  useSearchProducts,
  useOrders,
  useOrder,
  useCreateOrder,
  useCartQuery,
  useAddToCart,
  useUpdateCartItem,
  useRemoveCartItem,
  useOrganizationData,
  useOrganizationCredit,
  useVINDecode,
  useVehicleParts,
  useUserGarage,
  useInvoices,
  useInvoice,
} from './hooks';

import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return React.createElement(QueryClientProvider, { client: queryClient }, children);
}
