'use client';

import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import { queryClient } from './api-client';
import { IdentityProvider } from './contexts/identity-context';
import { ChannelProvider } from './contexts/channel-context';
import { OrganizationProvider } from './contexts/organization-context';
import { PricingProvider } from './contexts/pricing-context';
import { CartProvider } from './contexts/cart-context';
import { RoleProvider } from './contexts/role-context';
import { ContextBridgeProvider } from './contexts/context-bridge';
import { eventBus } from './event-bus';
import { createLoggingMiddleware } from './event-bus/middleware/logging';
import { createTelemetryMiddleware } from './event-bus/middleware/telemetry';
import type { Channel } from './types';

// ============================================================================
// Platform Configuration
// ============================================================================

export interface PlatformConfig {
  /**
   * The channel this shell is running in (B2B, B2C, or Agent)
   */
  channel: Channel;
  
  /**
   * API base URL
   */
  apiBaseUrl?: string;
  
  /**
   * Auth issuer URL
   */
  authIssuer?: string;
  
  /**
   * Enable React Query devtools in development
   */
  enableDevtools?: boolean;
  
  /**
   * Enable event bus logging
   */
  enableEventLogging?: boolean;
  
  /**
   * Enable telemetry collection
   */
  enableTelemetry?: boolean;
  
  /**
   * Telemetry endpoint URL
   */
  telemetryEndpoint?: string;
  
  /**
   * Feature flags
   */
  features?: {
    offlineMode?: boolean;
    aiAssistant?: boolean;
  };
}

const defaultConfig: PlatformConfig = {
  channel: 'B2B',
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL || '/api',
  authIssuer: process.env.NEXT_PUBLIC_AUTH_ISSUER || 'https://auth.platform.com',
  enableDevtools: process.env.NODE_ENV === 'development',
  enableEventLogging: process.env.NODE_ENV === 'development',
  enableTelemetry: process.env.NODE_ENV === 'production',
  telemetryEndpoint: '/api/telemetry',
  features: {
    offlineMode: false,
    aiAssistant: true,
  },
};

// ============================================================================
// Platform Context
// ============================================================================

interface PlatformContextValue {
  config: PlatformConfig;
  isReady: boolean;
}

const PlatformContext = React.createContext<PlatformContextValue | null>(null);

export const usePlatform = () => {
  const context = React.useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatform must be used within PlatformProvider');
  }
  return context;
};

// ============================================================================
// Platform Provider
// ============================================================================

interface PlatformProviderProps {
  children: React.ReactNode;
  config?: Partial<PlatformConfig>;
}

export function PlatformProvider({ 
  children, 
  config: userConfig 
}: PlatformProviderProps) {
  const [isReady, setIsReady] = React.useState(false);
  
  const config = React.useMemo(
    () => ({ ...defaultConfig, ...userConfig }),
    [userConfig]
  );
  
  // Initialize platform on mount
  React.useEffect(() => {
    const initializePlatform = async () => {
      // Register event bus middleware
      if (config.enableEventLogging) {
        eventBus.use(createLoggingMiddleware({
          logLevel: 'debug',
          includeTimestamp: true,
          filterEvents: (type) => !type.startsWith('internal:'),
        }));
      }
      
      if (config.enableTelemetry && config.telemetryEndpoint) {
        eventBus.use(createTelemetryMiddleware({
          endpoint: config.telemetryEndpoint,
          batchSize: 10,
          flushInterval: 5000,
          sampleRate: 1.0,
        }));
      }
      
      // Emit platform initialization event
      eventBus.emit('platform:initialized', {
        channel: config.channel,
        timestamp: Date.now(),
      });
      
      setIsReady(true);
    };
    
    initializePlatform();
    
    return () => {
      eventBus.emit('platform:shutdown', { timestamp: Date.now() });
    };
  }, [config]);
  
  const contextValue = React.useMemo(
    () => ({ config, isReady }),
    [config, isReady]
  );
  
  return (
    <PlatformContext.Provider value={contextValue}>
      <QueryClientProvider client={queryClient}>
        <ChannelProvider channel={config.channel}>
          <IdentityProvider>
            <OrganizationProvider>
              <RoleProvider>
                <PricingProvider>
                  <CartProvider>
                    <ContextBridgeProvider>
                      {children}
                    </ContextBridgeProvider>
                  </CartProvider>
                </PricingProvider>
              </RoleProvider>
            </OrganizationProvider>
          </IdentityProvider>
        </ChannelProvider>
        {config.enableDevtools && (
          <ReactQueryDevtools initialIsOpen={false} position="bottom" />
        )}
      </QueryClientProvider>
    </PlatformContext.Provider>
  );
}

// ============================================================================
// Convenience exports for shell applications
// ============================================================================

/**
 * B2B Shell Provider - pre-configured for B2B channel
 */
export function B2BShellProvider({ 
  children, 
  config 
}: { 
  children: React.ReactNode; 
  config?: Omit<Partial<PlatformConfig>, 'channel'>; 
}) {
  return (
    <PlatformProvider config={{ ...config, channel: 'B2B' }}>
      {children}
    </PlatformProvider>
  );
}

/**
 * B2C Shell Provider - pre-configured for B2C channel
 */
export function B2CShellProvider({ 
  children, 
  config 
}: { 
  children: React.ReactNode; 
  config?: Omit<Partial<PlatformConfig>, 'channel'>; 
}) {
  return (
    <PlatformProvider config={{ ...config, channel: 'B2C' }}>
      {children}
    </PlatformProvider>
  );
}

/**
 * Agent Shell Provider - pre-configured for AI Agent channel
 */
export function AgentShellProvider({ 
  children, 
  config 
}: { 
  children: React.ReactNode; 
  config?: Omit<Partial<PlatformConfig>, 'channel'>; 
}) {
  return (
    <PlatformProvider config={{ ...config, channel: 'Agent' }}>
      {children}
    </PlatformProvider>
  );
}
