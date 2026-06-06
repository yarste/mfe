/**
 * @platform/event-bus - Validation Middleware
 * Validates event payloads at runtime
 */

import type { EventCatalog } from '../event-catalog';
import type { EventMiddleware, MiddlewareFactory } from './types';

export interface ValidationOptions {
  enabled: boolean;
  strict: boolean; // Throw on validation error vs warn
  validators: Partial<{
    [K in keyof EventCatalog]: (payload: EventCatalog[K]) => boolean | string;
  }>;
}

const defaultOptions: ValidationOptions = {
  enabled: process.env.NODE_ENV === 'development',
  strict: false,
  validators: {},
};

export const createValidationMiddleware: MiddlewareFactory<Partial<ValidationOptions>> = (
  options = {}
) => {
  const config = { ...defaultOptions, ...options };

  const middleware: EventMiddleware = (event, next) => {
    if (!config.enabled) {
      next();
      return;
    }

    const validator = config.validators[event.type as keyof EventCatalog];
    
    if (validator) {
      const result = validator(event.payload as never);
      
      if (result !== true) {
        const message = typeof result === 'string' 
          ? result 
          : `Invalid payload for event: ${event.type}`;
        
        if (config.strict) {
          throw new Error(message);
        } else {
          console.warn(`[EventBus Validation] ${message}`, event.payload);
        }
      }
    }

    next();
  };

  return middleware;
};

/**
 * Common validators for platform events
 */
export const commonValidators: Partial<{
  [K in keyof EventCatalog]: (payload: EventCatalog[K]) => boolean | string;
}> = {
  'cart:item-added': (payload) => {
    if (!payload || typeof payload !== 'object') return 'Payload must be an object';
    if (!payload.item) return 'Missing item in payload';
    if (!payload.item.productId) return 'Missing productId in item';
    if (typeof payload.item.quantity !== 'number' || payload.item.quantity < 1) {
      return 'Invalid quantity';
    }
    return true;
  },
  
  'order:created': (payload) => {
    if (!payload || typeof payload !== 'object') return 'Payload must be an object';
    if (!payload.orderId) return 'Missing orderId';
    if (!payload.orderNumber) return 'Missing orderNumber';
    if (typeof payload.total !== 'number') return 'Invalid total';
    return true;
  },

  'auth:state-changed': (payload) => {
    if (!payload || typeof payload !== 'object') return 'Payload must be an object';
    const validStates = ['authenticated', 'anonymous', 'loading'];
    if (!validStates.includes(payload.authState)) {
      return `Invalid authState: ${payload.authState}`;
    }
    return true;
  },
};
