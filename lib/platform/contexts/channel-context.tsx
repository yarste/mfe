/**
 * @platform/contexts - Channel Context
 * Manages channel type (B2B/B2C) and capabilities
 */

'use client';

import React, { createContext, useContext, useMemo } from 'react';
import {
  type ChannelState,
  type ChannelType,
  type ChannelCapabilities,
  B2B_CAPABILITIES,
  B2C_CAPABILITIES,
} from '../types/context';

// ============================================
// Types
// ============================================

interface ChannelContextValue extends ChannelState {
  isB2B: boolean;
  isB2C: boolean;
  isAgent: boolean;
  hasCapability: (capability: keyof ChannelCapabilities) => boolean;
  isFeatureEnabled: (feature: string) => boolean;
}

// ============================================
// Context
// ============================================

const ChannelContext = createContext<ChannelContextValue | null>(null);

// ============================================
// Provider Props
// ============================================

interface ChannelProviderProps {
  children: React.ReactNode;
  channel: ChannelType;
  featureFlags?: Record<string, boolean>;
  capabilityOverrides?: Partial<ChannelCapabilities>;
}

// ============================================
// Provider
// ============================================

export function ChannelProvider({
  children,
  channel,
  featureFlags = {},
  capabilityOverrides = {},
}: ChannelProviderProps) {
  const value = useMemo<ChannelContextValue>(() => {
    // Get base capabilities for channel
    const baseCapabilities = channel === 'B2B' ? B2B_CAPABILITIES : B2C_CAPABILITIES;
    
    // Apply overrides
    const capabilities: ChannelCapabilities = {
      ...baseCapabilities,
      ...capabilityOverrides,
    };

    return {
      channel,
      capabilities,
      featureFlags,
      isB2B: channel === 'B2B',
      isB2C: channel === 'B2C',
      isAgent: channel === 'AGENT',
      hasCapability: (capability) => capabilities[capability] === true,
      isFeatureEnabled: (feature) => featureFlags[feature] === true,
    };
  }, [channel, featureFlags, capabilityOverrides]);

  return (
    <ChannelContext.Provider value={value}>
      {children}
    </ChannelContext.Provider>
  );
}

// ============================================
// Hooks
// ============================================

export function useChannel(): ChannelContextValue {
  const context = useContext(ChannelContext);
  if (!context) {
    throw new Error('useChannel must be used within a ChannelProvider');
  }
  return context;
}

export function useChannelType(): ChannelType {
  const { channel } = useChannel();
  return channel;
}

export function useCapabilities(): ChannelCapabilities {
  const { capabilities } = useChannel();
  return capabilities;
}

export function useHasCapability(capability: keyof ChannelCapabilities): boolean {
  const { hasCapability } = useChannel();
  return hasCapability(capability);
}

export function useIsB2B(): boolean {
  const { isB2B } = useChannel();
  return isB2B;
}

export function useIsB2C(): boolean {
  const { isB2C } = useChannel();
  return isB2C;
}

export function useFeatureFlag(feature: string): boolean {
  const { isFeatureEnabled } = useChannel();
  return isFeatureEnabled(feature);
}
