/**
 * @platform/api-client - Interceptors
 * Request and response interceptors for auth, context, and telemetry
 */

import { tokenStorage } from '@platform/auth';
import { eventBus } from '@platform/event-bus';
import type { RequestConfig } from '@platform/types';
import type { RequestInterceptor, ResponseInterceptor } from './client';

// ============================================
// Auth Interceptor
// ============================================

export const authInterceptor: RequestInterceptor = {
  onRequest: (config) => {
    const token = tokenStorage.getAccessToken();
    
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }

    return config;
  },
};

// ============================================
// Context Interceptor
// ============================================

interface ContextInterceptorOptions {
  getOrganizationId: () => string | null;
  getCompanyId: () => string | null;
  getChannel: () => string;
}

export function createContextInterceptor(options: ContextInterceptorOptions): RequestInterceptor {
  return {
    onRequest: (config) => {
      const orgId = options.getOrganizationId();
      const companyId = options.getCompanyId();
      const channel = options.getChannel();

      config.headers = {
        ...config.headers,
        ...(orgId && { 'X-Organization-ID': orgId }),
        ...(companyId && { 'X-Company-ID': companyId }),
        'X-Channel': channel,
      };

      return config;
    },
  };
}

// ============================================
// Retry Interceptor
// ============================================

export const retryInterceptor: ResponseInterceptor = {
  onResponse: (response, config) => {
    // Let the client handle the response
    return response;
  },
  onError: async (error, config) => {
    // Could implement retry logic here
    throw error;
  },
};

// ============================================
// Telemetry Interceptor
// ============================================

interface TelemetryData {
  endpoint: string;
  method: string;
  duration: number;
  status: number;
  success: boolean;
}

const telemetryBuffer: TelemetryData[] = [];
const TELEMETRY_FLUSH_INTERVAL = 5000;
const TELEMETRY_BATCH_SIZE = 10;

let telemetryFlushTimer: ReturnType<typeof setTimeout> | null = null;

function flushTelemetry() {
  if (telemetryBuffer.length === 0) return;

  const batch = telemetryBuffer.splice(0, TELEMETRY_BATCH_SIZE);
  
  // Emit telemetry events
  batch.forEach(data => {
    eventBus.emit('performance:api-latency', {
      endpoint: data.endpoint,
      duration: data.duration,
      status: data.status,
    });
  });
}

function scheduleTelemetryFlush() {
  if (telemetryFlushTimer) return;
  
  telemetryFlushTimer = setTimeout(() => {
    telemetryFlushTimer = null;
    flushTelemetry();
  }, TELEMETRY_FLUSH_INTERVAL);
}

export const telemetryInterceptor: ResponseInterceptor = {
  onResponse: (response, config) => {
    // Extract timing from response if available
    const serverTiming = response.headers.get('Server-Timing');
    let duration = 0;
    
    if (serverTiming) {
      const match = serverTiming.match(/total;dur=(\d+)/);
      if (match) {
        duration = parseInt(match[1], 10);
      }
    }

    telemetryBuffer.push({
      endpoint: config.url,
      method: config.method,
      duration,
      status: response.status,
      success: response.ok,
    });

    if (telemetryBuffer.length >= TELEMETRY_BATCH_SIZE) {
      flushTelemetry();
    } else {
      scheduleTelemetryFlush();
    }

    return response;
  },
};

// ============================================
// Error Handling Interceptor
// ============================================

export const errorHandlingInterceptor: ResponseInterceptor = {
  onResponse: (response, config) => {
    if (!response.ok) {
      // Emit error event for global handling
      eventBus.emit('analytics:error', {
        error: `API Error: ${response.status} ${response.statusText}`,
        context: {
          url: config.url,
          method: config.method,
          status: response.status,
        },
      });
    }
    return response;
  },
  onError: (error, config) => {
    eventBus.emit('analytics:error', {
      error: error.message,
      stack: error.stack,
      context: {
        url: config.url,
        method: config.method,
      },
    });
    throw error;
  },
};

// ============================================
// 401 Handler Interceptor
// ============================================

interface UnauthorizedHandlerOptions {
  onUnauthorized: () => void;
  refreshToken: () => Promise<void>;
}

export function createUnauthorizedHandler(options: UnauthorizedHandlerOptions): ResponseInterceptor {
  let isRefreshing = false;
  let refreshPromise: Promise<void> | null = null;

  return {
    onResponse: async (response, config) => {
      if (response.status === 401) {
        // Try to refresh token
        if (!isRefreshing) {
          isRefreshing = true;
          refreshPromise = options.refreshToken()
            .finally(() => {
              isRefreshing = false;
              refreshPromise = null;
            });
        }

        try {
          await refreshPromise;
          
          // Retry the original request
          const newToken = tokenStorage.getAccessToken();
          if (newToken) {
            const retryResponse = await fetch(config.url, {
              method: config.method,
              headers: {
                ...config.headers,
                Authorization: `Bearer ${newToken}`,
              },
              body: config.body ? JSON.stringify(config.body) : undefined,
            });
            return retryResponse;
          }
        } catch {
          options.onUnauthorized();
        }
      }

      return response;
    },
  };
}

// ============================================
// Cache Interceptor
// ============================================

interface CacheEntry {
  response: unknown;
  timestamp: number;
  etag?: string;
}

const responseCache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function createCacheInterceptor(
  cacheable: (config: RequestConfig) => boolean = (c) => c.method === 'GET'
): ResponseInterceptor {
  return {
    onResponse: async (response, config) => {
      if (!cacheable(config)) return response;

      const cacheKey = `${config.method}:${config.url}`;
      const etag = response.headers.get('ETag');

      // Clone response before reading body
      const clonedResponse = response.clone();
      const data = await clonedResponse.json();

      responseCache.set(cacheKey, {
        response: data,
        timestamp: Date.now(),
        etag: etag || undefined,
      });

      return response;
    },
  };
}

export function getCachedResponse<T>(method: string, url: string): T | null {
  const cacheKey = `${method}:${url}`;
  const entry = responseCache.get(cacheKey);

  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    responseCache.delete(cacheKey);
    return null;
  }

  return entry.response as T;
}

export function invalidateCache(pattern?: string): void {
  if (!pattern) {
    responseCache.clear();
    return;
  }

  for (const key of responseCache.keys()) {
    if (key.includes(pattern)) {
      responseCache.delete(key);
    }
  }
}
