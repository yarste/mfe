/**
 * @platform/event-bus - Core Event Bus Implementation
 * Typed event bus with middleware support and multi-tab sync
 */

import { v4 as uuidv4 } from 'uuid';
import {
  type EventCatalog,
  type EventPayload,
  type PlatformEvent,
  BROADCAST_EVENTS,
} from './event-catalog';
import type { EventMiddleware } from './middleware/types';

type EventCallback<K extends keyof EventCatalog> = (
  payload: EventPayload<K>,
  event: PlatformEvent<K>
) => void;

type UnsubscribeFn = () => void;

interface EmitOptions {
  broadcast?: boolean;
  correlationId?: string;
  source?: string;
}

/**
 * Platform Event Bus
 * 
 * Features:
 * - Type-safe event emission and subscription
 * - Middleware pipeline for logging, telemetry, validation
 * - BroadcastChannel for multi-tab synchronization
 * - Wildcard subscriptions for debugging
 */
class EventBus {
  private listeners = new Map<string, Set<EventCallback<keyof EventCatalog>>>();
  private wildcardListeners = new Set<(event: PlatformEvent) => void>();
  private middleware: EventMiddleware[] = [];
  private broadcastChannel: BroadcastChannel | null = null;
  private instanceId: string;
  private isInitialized = false;

  constructor() {
    this.instanceId = uuidv4();
  }

  /**
   * Initialize the event bus (call once in shell)
   */
  init(channelName: string = 'platform-events'): void {
    if (this.isInitialized) return;

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.broadcastChannel = new BroadcastChannel(channelName);
      this.broadcastChannel.onmessage = (event) => {
        this.handleBroadcastMessage(event.data);
      };
    }

    this.isInitialized = true;
  }

  /**
   * Add middleware to the event processing pipeline
   */
  use(middleware: EventMiddleware): void {
    this.middleware.push(middleware);
  }

  /**
   * Remove middleware from the pipeline
   */
  removeMiddleware(middleware: EventMiddleware): void {
    const index = this.middleware.indexOf(middleware);
    if (index > -1) {
      this.middleware.splice(index, 1);
    }
  }

  /**
   * Emit a typed event
   */
  emit<K extends keyof EventCatalog>(
    type: K,
    ...args: EventCatalog[K] extends void 
      ? [options?: EmitOptions] 
      : [payload: EventCatalog[K], options?: EmitOptions]
  ): void {
    const hasPayload = args.length > 0 && (
      args.length === 2 || 
      (args.length === 1 && !this.isEmitOptions(args[0]))
    );
    
    const payload = hasPayload ? args[0] as EventPayload<K> : undefined;
    const options = (hasPayload ? args[1] : args[0]) as EmitOptions | undefined;

    const event: PlatformEvent<K> = {
      type,
      payload: payload as EventPayload<K>,
      timestamp: Date.now(),
      source: options?.source ?? this.instanceId,
      correlationId: options?.correlationId ?? uuidv4(),
    };

    // Run through middleware pipeline
    this.runMiddleware(event as PlatformEvent, () => {
      // Dispatch to local listeners
      this.dispatchLocal(event as PlatformEvent);

      // Broadcast to other tabs if needed
      const shouldBroadcast = options?.broadcast ?? 
        BROADCAST_EVENTS.includes(type);
      
      if (shouldBroadcast && this.broadcastChannel) {
        this.broadcastChannel.postMessage({
          ...event,
          _broadcast: true,
          _sourceInstance: this.instanceId,
        });
      }
    });
  }

  /**
   * Subscribe to a specific event type
   */
  subscribe<K extends keyof EventCatalog>(
    type: K,
    callback: EventCallback<K>
  ): UnsubscribeFn {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    
    const callbacks = this.listeners.get(type)!;
    callbacks.add(callback as EventCallback<keyof EventCatalog>);

    return () => {
      callbacks.delete(callback as EventCallback<keyof EventCatalog>);
      if (callbacks.size === 0) {
        this.listeners.delete(type);
      }
    };
  }

  /**
   * Subscribe to multiple event types
   */
  subscribeMany<K extends keyof EventCatalog>(
    types: K[],
    callback: (type: K, payload: EventPayload<K>, event: PlatformEvent<K>) => void
  ): UnsubscribeFn {
    const unsubscribes = types.map(type =>
      this.subscribe(type, (payload, event) => {
        callback(type, payload, event);
      })
    );

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  }

  /**
   * Subscribe once - automatically unsubscribes after first event
   */
  once<K extends keyof EventCatalog>(
    type: K,
    callback: EventCallback<K>
  ): UnsubscribeFn {
    const unsubscribe = this.subscribe(type, (payload, event) => {
      unsubscribe();
      callback(payload, event);
    });
    return unsubscribe;
  }

  /**
   * Wait for an event (Promise-based)
   */
  waitFor<K extends keyof EventCatalog>(
    type: K,
    timeout?: number
  ): Promise<{ payload: EventPayload<K>; event: PlatformEvent<K> }> {
    return new Promise((resolve, reject) => {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;

      const unsubscribe = this.once(type, (payload, event) => {
        if (timeoutId) clearTimeout(timeoutId);
        resolve({ payload, event });
      });

      if (timeout) {
        timeoutId = setTimeout(() => {
          unsubscribe();
          reject(new Error(`Timeout waiting for event: ${type}`));
        }, timeout);
      }
    });
  }

  /**
   * Subscribe to all events (for debugging/monitoring)
   */
  subscribeAll(callback: (event: PlatformEvent) => void): UnsubscribeFn {
    this.wildcardListeners.add(callback);
    return () => {
      this.wildcardListeners.delete(callback);
    };
  }

  /**
   * Check if there are listeners for an event type
   */
  hasListeners(type: keyof EventCatalog): boolean {
    return (this.listeners.get(type)?.size ?? 0) > 0;
  }

  /**
   * Get listener count for an event type
   */
  listenerCount(type?: keyof EventCatalog): number {
    if (type) {
      return this.listeners.get(type)?.size ?? 0;
    }
    let total = 0;
    this.listeners.forEach(set => total += set.size);
    return total + this.wildcardListeners.size;
  }

  /**
   * Clear all listeners (use carefully)
   */
  clear(): void {
    this.listeners.clear();
    this.wildcardListeners.clear();
  }

  /**
   * Destroy the event bus
   */
  destroy(): void {
    this.clear();
    this.middleware = [];
    this.broadcastChannel?.close();
    this.broadcastChannel = null;
    this.isInitialized = false;
  }

  // Private methods

  private isEmitOptions(arg: unknown): arg is EmitOptions {
    if (!arg || typeof arg !== 'object') return false;
    const keys = Object.keys(arg);
    return keys.every(k => ['broadcast', 'correlationId', 'source'].includes(k));
  }

  private runMiddleware(event: PlatformEvent, callback: () => void): void {
    if (this.middleware.length === 0) {
      callback();
      return;
    }

    let index = 0;
    
    const next = () => {
      if (index < this.middleware.length) {
        const middleware = this.middleware[index++];
        try {
          const result = middleware(event, next);
          // Handle async middleware
          if (result instanceof Promise) {
            result.catch(err => {
              console.error('[EventBus] Middleware error:', err);
              next();
            });
          }
        } catch (err) {
          console.error('[EventBus] Middleware error:', err);
          next();
        }
      } else {
        callback();
      }
    };

    next();
  }

  private dispatchLocal(event: PlatformEvent): void {
    // Dispatch to specific listeners
    const callbacks = this.listeners.get(event.type);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(event.payload, event);
        } catch (err) {
          console.error(`[EventBus] Error in listener for ${event.type}:`, err);
        }
      });
    }

    // Dispatch to wildcard listeners
    this.wildcardListeners.forEach(callback => {
      try {
        callback(event);
      } catch (err) {
        console.error('[EventBus] Error in wildcard listener:', err);
      }
    });
  }

  private handleBroadcastMessage(data: PlatformEvent & { 
    _broadcast?: boolean; 
    _sourceInstance?: string; 
  }): void {
    // Ignore our own broadcasts
    if (data._sourceInstance === this.instanceId) return;

    // Clean up broadcast-specific fields
    const { _broadcast, _sourceInstance, ...event } = data;
    
    // Dispatch locally without re-broadcasting
    this.dispatchLocal(event as PlatformEvent);
  }
}

// Singleton instance
export const eventBus = new EventBus();

// Export class for testing
export { EventBus };
