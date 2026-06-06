/**
 * @platform/event-bus - React Hooks
 * React integration hooks for the event bus
 */

'use client';

import { useEffect, useCallback, useRef } from 'react';
import { eventBus } from './event-bus';
import type { EventCatalog, EventPayload, PlatformEvent } from './event-catalog';

/**
 * Subscribe to an event type
 */
export function useEventSubscription<K extends keyof EventCatalog>(
  type: K,
  callback: (payload: EventPayload<K>, event: PlatformEvent<K>) => void,
  deps: React.DependencyList = []
): void {
  const callbackRef = useRef(callback);
  
  // Update ref on every render to always have latest callback
  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    const unsubscribe = eventBus.subscribe(type, (payload, event) => {
      callbackRef.current(payload, event);
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, ...deps]);
}

/**
 * Subscribe to multiple event types
 */
export function useEventSubscriptions<K extends keyof EventCatalog>(
  types: K[],
  callback: (type: K, payload: EventPayload<K>, event: PlatformEvent<K>) => void,
  deps: React.DependencyList = []
): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    const unsubscribe = eventBus.subscribeMany(types, (type, payload, event) => {
      callbackRef.current(type, payload, event);
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(types), ...deps]);
}

/**
 * Get an emit function with stable reference
 */
export function useEventEmit<K extends keyof EventCatalog>(
  type: K
): EventCatalog[K] extends void
  ? () => void
  : (payload: EventCatalog[K]) => void {
  
  return useCallback(
    (payload?: EventPayload<K>) => {
      if (payload !== undefined) {
        // @ts-expect-error - generic emit overload
        eventBus.emit(type, payload as EventCatalog[K]);
      } else {
        // @ts-expect-error - void payload handling
        eventBus.emit(type);
      }
    },
    [type]
  ) as EventCatalog[K] extends void
    ? () => void
    : (payload: EventCatalog[K]) => void;
}

/**
 * Get the event bus instance
 */
export function useEventBus() {
  return eventBus;
}

/**
 * Subscribe to all events (debugging)
 */
export function useAllEvents(
  callback: (event: PlatformEvent) => void,
  enabled: boolean = true
): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = eventBus.subscribeAll((event) => {
      callbackRef.current(event);
    });

    return unsubscribe;
  }, [enabled]);
}

/**
 * Emit an event when component mounts
 */
export function useEmitOnMount<K extends keyof EventCatalog>(
  type: K,
  payload: EventCatalog[K] extends void ? undefined : EventCatalog[K]
): void {
  useEffect(() => {
    if (payload !== undefined) {
      // @ts-expect-error - generic emit overload
      eventBus.emit(type, payload as EventCatalog[K]);
    } else {
      // @ts-expect-error - void payload handling
      eventBus.emit(type);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Emit an event when component unmounts
 */
export function useEmitOnUnmount<K extends keyof EventCatalog>(
  type: K,
  payload: EventCatalog[K] extends void ? undefined : EventCatalog[K]
): void {
  const payloadRef = useRef(payload);
  
  useEffect(() => {
    payloadRef.current = payload;
  });

  useEffect(() => {
    return () => {
      if (payloadRef.current !== undefined) {
        // @ts-expect-error - generic emit overload
        eventBus.emit(type, payloadRef.current as EventCatalog[K]);
      } else {
        // @ts-expect-error - void payload handling
        eventBus.emit(type);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Wait for an event (async hook)
 */
export function useWaitForEvent<K extends keyof EventCatalog>(
  type: K,
  options: { timeout?: number; enabled?: boolean } = {}
): {
  waiting: boolean;
  result: { payload: EventPayload<K>; event: PlatformEvent<K> } | null;
  error: Error | null;
  reset: () => void;
} {
  const [state, setState] = React.useState<{
    waiting: boolean;
    result: { payload: EventPayload<K>; event: PlatformEvent<K> } | null;
    error: Error | null;
  }>({
    waiting: options.enabled !== false,
    result: null,
    error: null,
  });

  useEffect(() => {
    if (options.enabled === false) return;

    let cancelled = false;

    eventBus
      .waitFor(type, options.timeout)
      .then((result) => {
        if (!cancelled) {
          setState({ waiting: false, result, error: null });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setState({ waiting: false, result: null, error });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [type, options.timeout, options.enabled]);

  const reset = useCallback(() => {
    setState({ waiting: true, result: null, error: null });
  }, []);

  return { ...state, reset };
}

// Need React for useState
import * as React from 'react';
