/**
 * @platform/event-bus - Middleware Types
 * Middleware system for event processing
 */

import type { EventCatalog, PlatformEvent } from '../event-catalog';

/**
 * Middleware function type
 */
export type EventMiddleware = (
  event: PlatformEvent,
  next: () => void
) => void | Promise<void>;

/**
 * Middleware context with utilities
 */
export interface MiddlewareContext {
  event: PlatformEvent;
  timestamp: number;
  aborted: boolean;
  abort: () => void;
  setMetadata: (key: string, value: unknown) => void;
  getMetadata: (key: string) => unknown;
}

/**
 * Middleware factory function
 */
export type MiddlewareFactory<TOptions = unknown> = (
  options?: TOptions
) => EventMiddleware;
