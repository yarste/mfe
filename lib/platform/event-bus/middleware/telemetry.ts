/**
 * @platform/event-bus - Telemetry Middleware
 * Collects events for analytics pipeline
 */

import type { PlatformEvent } from '../event-catalog';
import type { EventMiddleware, MiddlewareFactory } from './types';

export interface TelemetryOptions {
  enabled: boolean;
  batchSize: number;
  flushInterval: number;
  endpoint?: string;
  filter?: (eventType: string) => boolean;
  transform?: (event: PlatformEvent) => Record<string, unknown>;
}

const defaultOptions: TelemetryOptions = {
  enabled: true,
  batchSize: 10,
  flushInterval: 5000,
};

interface TelemetryCollector {
  buffer: PlatformEvent[];
  flushTimer: ReturnType<typeof setTimeout> | null;
  flush: () => Promise<void>;
}

export const createTelemetryMiddleware: MiddlewareFactory<Partial<TelemetryOptions>> = (
  options = {}
) => {
  const config = { ...defaultOptions, ...options };
  
  const collector: TelemetryCollector = {
    buffer: [],
    flushTimer: null,
    flush: async () => {
      if (collector.buffer.length === 0) return;

      const events = [...collector.buffer];
      collector.buffer = [];

      if (config.endpoint) {
        try {
          await fetch(config.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              events: events.map(e => config.transform ? config.transform(e) : e),
              timestamp: Date.now(),
            }),
            keepalive: true,
          });
        } catch (error) {
          console.error('[Telemetry] Failed to flush events:', error);
          // Re-add events to buffer for retry
          collector.buffer.unshift(...events);
        }
      }
    },
  };

  const scheduleFlush = () => {
    if (collector.flushTimer) return;
    
    collector.flushTimer = setTimeout(() => {
      collector.flushTimer = null;
      collector.flush();
    }, config.flushInterval);
  };

  // Flush on page unload
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      collector.flush();
    });

    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        collector.flush();
      }
    });
  }

  const middleware: EventMiddleware = (event, next) => {
    if (!config.enabled) {
      next();
      return;
    }

    if (config.filter && !config.filter(event.type)) {
      next();
      return;
    }

    collector.buffer.push(event);

    if (collector.buffer.length >= config.batchSize) {
      collector.flush();
    } else {
      scheduleFlush();
    }

    next();
  };

  return middleware;
};

/**
 * Default transform for analytics events
 */
export const defaultTelemetryTransform = (event: PlatformEvent): Record<string, unknown> => ({
  event: event.type,
  properties: event.payload,
  timestamp: event.timestamp,
  correlationId: event.correlationId,
  source: event.source,
});
