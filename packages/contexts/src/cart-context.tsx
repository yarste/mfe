/**
 * @platform/contexts - Cart Context
 * Manages shopping cart with Zustand and offline support
 */

'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { eventBus } from '@platform/event-bus';
import { useOrganization } from './organization-context';
import { usePricing } from './pricing-context';
import type { CartState, CartContextItem, CartTotals, CartError, CartActions, AddToCartInput } from '@platform/types';

// ============================================
// Types
// ============================================

interface CartStore extends CartState, CartActions {
  _setOrganizationId: (orgId: string | null) => void;
  _recalculateTotals: () => void;
}

interface CartContextValue extends CartState, CartActions {
  isEmpty: boolean;
  hasErrors: boolean;
  getItem: (productId: string) => CartContextItem | undefined;
  getItemQuantity: (productId: string) => number;
}

// ============================================
// IndexedDB Storage for Zustand
// ============================================

const indexedDBStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof window === 'undefined') return null;
    
    try {
      const { openDB } = await import('idb');
      const db = await openDB('platform-cart', 1, {
        upgrade(db) {
          db.createObjectStore('cart');
        },
      });
      const value = await db.get('cart', name);
      return value ?? null;
    } catch {
      // Fallback to localStorage
      return localStorage.getItem(name);
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof window === 'undefined') return;
    
    try {
      const { openDB } = await import('idb');
      const db = await openDB('platform-cart', 1, {
        upgrade(db) {
          db.createObjectStore('cart');
        },
      });
      await db.put('cart', value, name);
    } catch {
      // Fallback to localStorage
      localStorage.setItem(name, value);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    if (typeof window === 'undefined') return;
    
    try {
      const { openDB } = await import('idb');
      const db = await openDB('platform-cart', 1);
      await db.delete('cart', name);
    } catch {
      localStorage.removeItem(name);
    }
  },
};

// ============================================
// Initial State
// ============================================

const initialCartState: CartState = {
  items: [],
  totals: {
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    total: 0,
    itemCount: 0,
    currency: 'USD',
    savingsTotal: 0,
  },
  itemCount: 0,
  isLoading: false,
  isSyncing: false,
  lastSyncedAt: null,
  pendingSync: false,
  errors: [],
};

// ============================================
// Zustand Store
// ============================================

const useCartStore = create<CartStore>()(
  persist(
    immer((set, get) => ({
      ...initialCartState,
      _organizationId: null as string | null,

      _setOrganizationId: (orgId) => {
        set((state) => {
          (state as unknown as { _organizationId: string | null })._organizationId = orgId;
        });
      },

      _recalculateTotals: () => {
        set((state) => {
          const subtotal = state.items.reduce((sum, item) => sum + item.total, 0);
          state.totals.subtotal = subtotal;
          state.totals.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
          state.totals.total = subtotal - state.totals.discount + state.totals.shipping + state.totals.tax;
          state.itemCount = state.totals.itemCount;
        });
      },

      addItem: async (input: AddToCartInput) => {
        const { productId, variantId, quantity } = input;
        
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.productId === productId && item.variantId === variantId
          );

          if (existingIndex >= 0) {
            state.items[existingIndex].quantity += quantity;
            state.items[existingIndex].total = 
              state.items[existingIndex].unitPrice * state.items[existingIndex].quantity;
          } else {
            // In real app, fetch product details here
            const newItem: CartContextItem = {
              id: `${productId}-${variantId ?? 'default'}-${Date.now()}`,
              productId,
              variantId,
              sku: '', // Would be fetched
              name: '', // Would be fetched
              quantity,
              unitPrice: 0, // Would be fetched
              total: 0,
              inStock: true,
            };
            state.items.push(newItem);
          }
          state.pendingSync = true;
        });

        get()._recalculateTotals();

        const item = get().items.find(
          (i) => i.productId === productId && i.variantId === variantId
        );
        
        if (item) {
          eventBus.emit('cart:item-added', { item, source: 'pdp' });
        }
      },

      removeItem: async (itemId: string) => {
        const item = get().items.find((i) => i.id === itemId);
        
        set((state) => {
          state.items = state.items.filter((i) => i.id !== itemId);
          state.pendingSync = true;
        });

        get()._recalculateTotals();

        if (item) {
          eventBus.emit('cart:item-removed', { itemId, sku: item.sku });
        }
      },

      updateQuantity: async (itemId: string, quantity: number) => {
        const item = get().items.find((i) => i.id === itemId);
        const previousQuantity = item?.quantity ?? 0;

        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        set((state) => {
          const item = state.items.find((i) => i.id === itemId);
          if (item) {
            item.quantity = quantity;
            item.total = item.unitPrice * quantity;
            state.pendingSync = true;
          }
        });

        get()._recalculateTotals();

        eventBus.emit('cart:item-updated', { itemId, quantity, previousQuantity });
      },

      clear: async () => {
        const itemCount = get().items.length;
        
        set((state) => {
          state.items = [];
          state.totals = { ...initialCartState.totals };
          state.itemCount = 0;
          state.errors = [];
          state.pendingSync = true;
        });

        eventBus.emit('cart:cleared', { itemCount });
      },

      applyCoupon: async (code: string) => {
        // In real app, validate coupon via API
        set((state) => {
          // Simulated discount
          state.totals.discount += 10;
          state.pendingSync = true;
        });

        get()._recalculateTotals();
        eventBus.emit('cart:coupon-applied', { code, discount: 10 });
      },

      removeCoupon: async (code: string) => {
        set((state) => {
          state.totals.discount = 0;
          state.pendingSync = true;
        });

        get()._recalculateTotals();
        eventBus.emit('cart:coupon-removed', { code });
      },

      syncWithServer: async () => {
        if (!get().pendingSync) return;

        set((state) => {
          state.isSyncing = true;
        });

        try {
          // In real app, sync with server here
          // const response = await cartService.sync(get().items);
          
          set((state) => {
            state.isSyncing = false;
            state.lastSyncedAt = Date.now();
            state.pendingSync = false;
            state.errors = [];
          });

          eventBus.emit('cart:synced', { 
            items: get().items, 
            totals: get().totals 
          });
        } catch (error) {
          set((state) => {
            state.isSyncing = false;
          });

          eventBus.emit('cart:sync-failed', { 
            error: error instanceof Error ? error.message : 'Sync failed' 
          });
        }
      },
    })),
    {
      name: 'platform-cart',
      storage: createJSONStorage(() => indexedDBStorage),
      partialize: (state) => ({
        items: state.items,
        totals: state.totals,
        itemCount: state.itemCount,
      }),
    }
  )
);

// ============================================
// Context
// ============================================

const CartContext = createContext<CartContextValue | null>(null);

// ============================================
// Provider Props
// ============================================

interface CartProviderProps {
  children: React.ReactNode;
  onSync?: (items: CartContextItem[]) => Promise<{
    items: CartContextItem[];
    totals: CartTotals;
    errors: CartError[];
  }>;
}

// ============================================
// Provider
// ============================================

export function CartProvider({ children, onSync }: CartProviderProps) {
  const { organizationId, companyId } = useOrganization();
  const { currency } = usePricing();
  const store = useCartStore();
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update organization context in store
  useEffect(() => {
    store._setOrganizationId(organizationId);
  }, [organizationId, store]);

  // Update currency in totals
  useEffect(() => {
    if (currency && store.totals.currency !== currency) {
      useCartStore.setState((state) => ({
        totals: { ...state.totals, currency },
      }));
    }
  }, [currency, store.totals.currency]);

  // Clear cart when organization changes
  useEffect(() => {
    const unsubscribe = eventBus.subscribe('organization:switched', () => {
      store.clear();
    });

    return unsubscribe;
  }, [store]);

  // Debounced sync
  useEffect(() => {
    if (!store.pendingSync) return;

    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current);
    }

    syncTimeoutRef.current = setTimeout(() => {
      store.syncWithServer();
    }, 1000);

    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [store.pendingSync, store]);

  // ============================================
  // Context Value
  // ============================================

  const value = useMemo<CartContextValue>(() => ({
    items: store.items,
    totals: store.totals,
    itemCount: store.itemCount,
    isLoading: store.isLoading,
    isSyncing: store.isSyncing,
    lastSyncedAt: store.lastSyncedAt,
    pendingSync: store.pendingSync,
    errors: store.errors,
    isEmpty: store.items.length === 0,
    hasErrors: store.errors.length > 0,
    
    addItem: store.addItem,
    removeItem: store.removeItem,
    updateQuantity: store.updateQuantity,
    clear: store.clear,
    applyCoupon: store.applyCoupon,
    removeCoupon: store.removeCoupon,
    syncWithServer: store.syncWithServer,
    
    getItem: (productId: string) => 
      store.items.find((item) => item.productId === productId),
    getItemQuantity: (productId: string) =>
      store.items.find((item) => item.productId === productId)?.quantity ?? 0,
  }), [store]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// ============================================
// Hooks
// ============================================

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export function useCartItems(): CartContextItem[] {
  const { items } = useCart();
  return items;
}

export function useCartTotals(): CartTotals {
  const { totals } = useCart();
  return totals;
}

export function useCartItemCount(): number {
  const { itemCount } = useCart();
  return itemCount;
}

export function useIsCartEmpty(): boolean {
  const { isEmpty } = useCart();
  return isEmpty;
}

export function useAddToCart(): (input: AddToCartInput) => Promise<void> {
  const { addItem } = useCart();
  return addItem;
}

export function useCartActions() {
  const store = useCartStore();
  return useMemo(() => ({
    addItem: store.addItem,
    removeItem: store.removeItem,
    updateQuantity: store.updateQuantity,
    clearCart: store.clear,
    applyCoupon: store.applyCoupon,
    removeCoupon: store.removeCoupon,
    syncWithServer: store.syncWithServer,
  }), [store]);
}

// Direct store access for non-React usage
export { useCartStore };
