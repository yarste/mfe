/**
 * @platform/contexts - Context Bridge
 * Enables Shell-MFE context sharing
 */

'use client';

import { useSyncExternalStore, useCallback } from 'react';
import type { ContextSnapshot } from '../types/context';

// ============================================
// Context Bridge Singleton
// ============================================

type Subscriber = (snapshot: ContextSnapshot) => void;

class ContextBridge {
  private snapshot: ContextSnapshot | null = null;
  private subscribers = new Set<Subscriber>();
  private broadcastChannel: BroadcastChannel | null = null;
  private instanceId: string;

  constructor() {
    this.instanceId = typeof crypto !== 'undefined' 
      ? crypto.randomUUID() 
      : Math.random().toString(36).substring(2);
  }

  /**
   * Initialize broadcast channel for multi-tab sync
   */
  init(channelName: string = 'platform-context'): void {
    if (typeof window === 'undefined') return;
    
    if (!this.broadcastChannel && 'BroadcastChannel' in window) {
      this.broadcastChannel = new BroadcastChannel(channelName);
      this.broadcastChannel.onmessage = (event) => {
        if (event.data._sourceInstance !== this.instanceId) {
          this.snapshot = event.data.snapshot;
          this.notifySubscribers();
        }
      };
    }
  }

  /**
   * Update context snapshot (called by Shell)
   */
  updateContext(partial: Partial<ContextSnapshot>): void {
    this.snapshot = {
      ...this.snapshot!,
      ...partial,
      timestamp: Date.now(),
    };

    this.notifySubscribers();

    // Broadcast to other tabs
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        snapshot: this.snapshot,
        _sourceInstance: this.instanceId,
      });
    }
  }

  /**
   * Set full context snapshot
   */
  setContext(snapshot: ContextSnapshot): void {
    this.snapshot = { ...snapshot, timestamp: Date.now() };
    this.notifySubscribers();
  }

  /**
   * Get current context snapshot
   */
  getContext(): ContextSnapshot {
    if (!this.snapshot) {
      throw new Error('Context not initialized. Ensure Shell has loaded.');
    }
    return this.snapshot;
  }

  /**
   * Get context or null if not initialized
   */
  getContextOrNull(): ContextSnapshot | null {
    return this.snapshot;
  }

  /**
   * Check if context is initialized
   */
  isInitialized(): boolean {
    return this.snapshot !== null;
  }

  /**
   * Subscribe to context changes
   */
  subscribe(callback: Subscriber): () => void {
    this.subscribers.add(callback);
    
    // Immediately call with current snapshot if available
    if (this.snapshot) {
      callback(this.snapshot);
    }

    return () => {
      this.subscribers.delete(callback);
    };
  }

  /**
   * Get subscriber for useSyncExternalStore
   */
  getSubscribe(): (callback: () => void) => () => void {
    return (callback: () => void) => {
      const wrappedCallback = () => callback();
      this.subscribers.add(wrappedCallback as unknown as Subscriber);
      return () => {
        this.subscribers.delete(wrappedCallback as unknown as Subscriber);
      };
    };
  }

  /**
   * Get snapshot for useSyncExternalStore
   */
  getSnapshot(): ContextSnapshot | null {
    return this.snapshot;
  }

  /**
   * Get server snapshot for SSR
   */
  getServerSnapshot(): ContextSnapshot | null {
    return null;
  }

  /**
   * Clear context (on sign out)
   */
  clear(): void {
    this.snapshot = null;
    this.notifySubscribers();
  }

  /**
   * Destroy bridge
   */
  destroy(): void {
    this.clear();
    this.subscribers.clear();
    this.broadcastChannel?.close();
    this.broadcastChannel = null;
  }

  private notifySubscribers(): void {
    if (this.snapshot) {
      this.subscribers.forEach((callback) => {
        try {
          callback(this.snapshot!);
        } catch (error) {
          console.error('[ContextBridge] Subscriber error:', error);
        }
      });
    }
  }
}

// Singleton instance
export const contextBridge = new ContextBridge();

// ============================================
// React Hook for MFE Usage
// ============================================

/**
 * Hook to access context bridge from MFE
 * Uses useSyncExternalStore for proper React 18+ integration
 */
export function useContextBridge(): ContextSnapshot | null {
  const subscribe = useCallback(
    (callback: () => void) => contextBridge.subscribe(() => callback()),
    []
  );

  const getSnapshot = useCallback(
    () => contextBridge.getSnapshot(),
    []
  );

  const getServerSnapshot = useCallback(
    () => contextBridge.getServerSnapshot(),
    []
  );

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Hook that throws if context not initialized
 */
export function useRequiredContextBridge(): ContextSnapshot {
  const context = useContextBridge();
  
  if (!context) {
    throw new Error('Context bridge not initialized. Ensure Shell has loaded.');
  }

  return context;
}

/**
 * Hook to check if running in MFE context
 */
export function useIsInMFE(): boolean {
  const context = useContextBridge();
  return context !== null;
}

// ============================================
// Context Bridge Provider (for Shell)
// ============================================

import React, { useEffect } from 'react';
import { useIdentity } from './identity-context';
import { useChannel } from './channel-context';
import { useOrganization } from './organization-context';
import { usePricing } from './pricing-context';
import { useRole } from './role-context';
import { useCart } from './cart-context';

interface ContextBridgeProviderProps {
  children: React.ReactNode;
  channelName?: string;
}

/**
 * Provider that syncs all contexts to the bridge
 * Use in Shell to make context available to MFEs
 */
export function ContextBridgeProvider({
  children,
  channelName = 'platform-context',
}: ContextBridgeProviderProps) {
  const identity = useIdentity();
  const channel = useChannel();
  const organization = useOrganization();
  const pricing = usePricing();
  const role = useRole();
  const cart = useCart();

  // Initialize bridge
  useEffect(() => {
    contextBridge.init(channelName);
    return () => {
      // Don't destroy on unmount - other tabs may need it
    };
  }, [channelName]);

  // Sync all contexts to bridge
  useEffect(() => {
    const snapshot: ContextSnapshot = {
      identity: {
        userId: identity.userId,
        email: identity.email,
        name: identity.name,
        avatar: identity.avatar,
        authState: identity.authState,
        user: identity.user,
        preferences: identity.preferences,
        claims: identity.claims,
      },
      channel: {
        channel: channel.channel,
        capabilities: channel.capabilities,
        featureFlags: channel.featureFlags,
      },
      organization: {
        holdingId: organization.holdingId,
        organizationId: organization.organizationId,
        companyId: organization.companyId,
        holding: organization.holding,
        organization: organization.organization,
        company: organization.company,
        companies: organization.companies,
        membership: organization.membership,
        isHoldingAdmin: organization.isHoldingAdmin,
        isOrgAdmin: organization.isOrgAdmin,
        canSwitchOrganization: organization.canSwitchOrganization,
        canSwitchCompany: organization.canSwitchCompany,
      },
      pricing: {
        priceListId: pricing.priceListId,
        priceListName: pricing.priceListName,
        currency: pricing.currency,
        currencySymbol: pricing.currencySymbol,
        locale: pricing.locale,
        taxRate: pricing.taxRate,
        showPricesWithTax: pricing.showPricesWithTax,
        discountGroupId: pricing.discountGroupId,
        discountRules: pricing.discountRules,
        creditLimit: pricing.creditLimit,
        currentBalance: pricing.currentBalance,
        availableCredit: pricing.availableCredit,
        paymentTerms: pricing.paymentTerms,
      },
      role: {
        roles: role.roles,
        permissions: role.permissions,
        restrictions: role.restrictions,
        effectivePermissions: role.effectivePermissions,
      },
      cart: {
        items: cart.items,
        totals: cart.totals,
        itemCount: cart.itemCount,
        isLoading: cart.isLoading,
        isSyncing: cart.isSyncing,
        lastSyncedAt: cart.lastSyncedAt,
        pendingSync: cart.pendingSync,
        errors: cart.errors,
      },
      timestamp: Date.now(),
    };

    contextBridge.setContext(snapshot);
  }, [identity, channel, organization, pricing, role, cart]);

  return <>{children}</>;
}
