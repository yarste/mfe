/**
 * @platform/api-client - Core HTTP Client
 * Type-safe HTTP client with interceptors
 */

import { v4 as uuidv4 } from 'uuid';
import type { ApiResponse, ApiListResponse, ApiError, RequestConfig } from '@platform/types';

// ============================================
// Types
// ============================================

export interface ClientConfig {
  baseUrl: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  headers?: Record<string, string>;
}

export interface RequestInterceptor {
  onRequest: (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;
}

export interface ResponseInterceptor {
  onResponse: (response: Response, config: RequestConfig) => Response | Promise<Response>;
  onError?: (error: Error, config: RequestConfig) => Response | Promise<Response>;
}

interface RequestMetadata {
  traceId: string;
  spanId: string;
  startTime: number;
}

// ============================================
// API Client
// ============================================

export class ApiClient {
  private config: Required<ClientConfig>;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];

  constructor(config: ClientConfig) {
    this.config = {
      timeout: 30000,
      retries: 3,
      retryDelay: 1000,
      headers: {},
      ...config,
    };
  }

  /**
   * Add request interceptor
   */
  useRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * Add response interceptor
   */
  useResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * Remove request interceptor
   */
  removeRequestInterceptor(interceptor: RequestInterceptor): void {
    const index = this.requestInterceptors.indexOf(interceptor);
    if (index > -1) this.requestInterceptors.splice(index, 1);
  }

  /**
   * Remove response interceptor
   */
  removeResponseInterceptor(interceptor: ResponseInterceptor): void {
    const index = this.responseInterceptors.indexOf(interceptor);
    if (index > -1) this.responseInterceptors.splice(index, 1);
  }

  /**
   * Make HTTP request
   */
  async request<T>(config: RequestConfig): Promise<ApiResponse<T>> {
    // Generate trace IDs
    const metadata: RequestMetadata = {
      traceId: uuidv4(),
      spanId: uuidv4(),
      startTime: performance.now(),
    };

    // Build full config
    let fullConfig: RequestConfig = {
      ...config,
      headers: {
        'Content-Type': 'application/json',
        'X-Trace-ID': metadata.traceId,
        'X-Span-ID': metadata.spanId,
        ...this.config.headers,
        ...config.headers,
      },
    };

    // Run request interceptors
    for (const interceptor of this.requestInterceptors) {
      fullConfig = await interceptor.onRequest(fullConfig);
    }

    // Build URL with query params
    const url = this.buildUrl(fullConfig.url, fullConfig.params);

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      fullConfig.timeout ?? this.config.timeout
    );

    try {
      let response = await this.executeWithRetry(url, fullConfig, controller.signal, metadata);
      
      clearTimeout(timeoutId);

      // Run response interceptors
      for (const interceptor of this.responseInterceptors) {
        response = await interceptor.onResponse(response, fullConfig);
      }

      // Parse response
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          data: null as unknown as T,
          errors: errorData.errors || [{ code: 'HTTP_ERROR', message: response.statusText }],
        };
      }

      const data = await response.json();
      
      return {
        success: true,
        data: data.data ?? data,
        meta: {
          requestId: metadata.traceId,
          timestamp: new Date().toISOString(),
          duration: performance.now() - metadata.startTime,
        },
      };
    } catch (error) {
      clearTimeout(timeoutId);

      // Run error interceptors
      for (const interceptor of this.responseInterceptors) {
        if (interceptor.onError) {
          try {
            const response = await interceptor.onError(error as Error, fullConfig);
            const data = await response.json();
            return {
              success: true,
              data: data.data ?? data,
              meta: {
                requestId: metadata.traceId,
                timestamp: new Date().toISOString(),
                duration: performance.now() - metadata.startTime,
              },
            };
          } catch {
            // Continue to next interceptor or throw
          }
        }
      }

      return {
        success: false,
        data: null as unknown as T,
        errors: [{
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : 'Request failed',
        }],
      };
    }
  }

  /**
   * Execute request with retry logic
   */
  private async executeWithRetry(
    url: string,
    config: RequestConfig,
    signal: AbortSignal,
    metadata: RequestMetadata
  ): Promise<Response> {
    const maxRetries = config.retries ?? this.config.retries;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(url, {
          method: config.method,
          headers: config.headers,
          body: config.body ? JSON.stringify(config.body) : undefined,
          signal: config.signal ?? signal,
          cache: config.cache,
        });

        // Don't retry on client errors (4xx)
        if (response.status >= 400 && response.status < 500) {
          return response;
        }

        // Retry on server errors (5xx)
        if (response.status >= 500 && attempt < maxRetries) {
          await this.delay(this.config.retryDelay * Math.pow(2, attempt));
          continue;
        }

        return response;
      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on abort
        if (error instanceof DOMException && error.name === 'AbortError') {
          throw error;
        }

        // Retry on network errors
        if (attempt < maxRetries) {
          await this.delay(this.config.retryDelay * Math.pow(2, attempt));
        }
      }
    }

    throw lastError || new Error('Request failed after retries');
  }

  /**
   * Build URL with query parameters
   */
  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(path, this.config.baseUrl);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    return url.toString();
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ============================================
  // Convenience Methods
  // ============================================

  async get<T>(url: string, params?: Record<string, string | number | boolean | undefined>): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'GET', url, params });
  }

  async post<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'POST', url, body });
  }

  async put<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'PUT', url, body });
  }

  async patch<T>(url: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'PATCH', url, body });
  }

  async delete<T>(url: string): Promise<ApiResponse<T>> {
    return this.request<T>({ method: 'DELETE', url });
  }
}

// ============================================
// Factory
// ============================================

let defaultClient: ApiClient | null = null;

export function createApiClient(config: ClientConfig): ApiClient {
  defaultClient = new ApiClient(config);
  return defaultClient;
}

export function getApiClient(): ApiClient {
  if (!defaultClient) {
    throw new Error('ApiClient not initialized. Call createApiClient first.');
  }
  return defaultClient;
}
