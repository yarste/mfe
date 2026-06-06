/**
 * @platform/event-bus - Logging Middleware
 * Logs events for debugging and monitoring
 */

import type { EventMiddleware, MiddlewareFactory } from './types';

export interface LoggingOptions {
  enabled: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  prefix: string;
  includePayload: boolean;
  filter?: (eventType: string) => boolean;
}

const defaultOptions: LoggingOptions = {
  enabled: process.env.NODE_ENV === 'development',
  logLevel: 'debug',
  prefix: '[EventBus]',
  includePayload: true,
};

export const createLoggingMiddleware: MiddlewareFactory<Partial<LoggingOptions>> = (
  options = {}
) => {
  const config = { ...defaultOptions, ...options };

  const middleware: EventMiddleware = (event, next) => {
    if (!config.enabled) {
      next();
      return;
    }

    if (config.filter && !config.filter(event.type)) {
      next();
      return;
    }

    const timestamp = new Date(event.timestamp).toISOString();
    const logFn = console[config.logLevel] || console.log;

    if (config.includePayload) {
      logFn(
        `${config.prefix} ${timestamp} [${event.type}]`,
        event.payload,
        event.correlationId ? `(${event.correlationId})` : ''
      );
    } else {
      logFn(
        `${config.prefix} ${timestamp} [${event.type}]`,
        event.correlationId ? `(${event.correlationId})` : ''
      );
    }

    next();
  };

  return middleware;
};
