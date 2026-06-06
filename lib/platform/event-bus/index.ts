/**
 * @platform/event-bus - Main Export
 */

// Core
export { eventBus, EventBus } from './event-bus';

// Types and catalog
export {
  type EventCatalog,
  type EventPayload,
  type PlatformEvent,
  BROADCAST_EVENTS,
  ANALYTICS_EVENTS,
} from './event-catalog';

// Middleware
export {
  type EventMiddleware,
  type MiddlewareContext,
  type MiddlewareFactory,
  createLoggingMiddleware,
  createTelemetryMiddleware,
  createValidationMiddleware,
  defaultTelemetryTransform,
  commonValidators,
} from './middleware';

// React hooks
export {
  useEventSubscription,
  useEventSubscriptions,
  useEventEmit,
  useEventBus,
  useAllEvents,
  useEmitOnMount,
  useEmitOnUnmount,
  useWaitForEvent,
} from './hooks';
