/**
 * @platform/contexts - Pricing Context
 * Manages pricing, currency, and discount information
 */

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import { eventBus } from '@platform/event-bus';
import { useOrganization } from './organization-context';
import type { PricingState, DiscountRule } from '@platform/types';

// ============================================
// Types
// ============================================

interface PricingContextValue extends PricingState {
  formatPrice: (amount: number, options?: FormatPriceOptions) => string;
  calculateDiscount: (productId: string, quantity: number, basePrice: number) => number;
  getEffectivePrice: (productId: string, quantity: number, basePrice: number) => number;
  hasSufficientCredit: (amount: number) => boolean;
  refreshPricing: () => Promise<void>;
}

interface FormatPriceOptions {
  showCurrency?: boolean;
  includeTax?: boolean;
  decimals?: number;
}

// ============================================
// Context
// ============================================

const PricingContext = createContext<PricingContextValue | null>(null);

// ============================================
// Default State
// ============================================

const defaultPricingState: PricingState = {
  priceListId: null,
  priceListName: null,
  currency: 'USD',
  currencySymbol: '$',
  locale: 'en-US',
  taxRate: 0,
  showPricesWithTax: false,
  discountGroupId: null,
  discountRules: [],
  creditLimit: null,
  currentBalance: null,
  availableCredit: null,
  paymentTerms: null,
};

// ============================================
// Currency Symbols
// ============================================

const currencySymbols: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  UAH: '₴',
  PLN: 'zł',
  CZK: 'Kč',
};

// ============================================
// Provider Props
// ============================================

interface PricingProviderProps {
  children: React.ReactNode;
  initialPricing?: Partial<PricingState>;
  onFetchPricing?: (organizationId: string, companyId: string) => Promise<PricingState>;
}

// ============================================
// Provider
// ============================================

export function PricingProvider({
  children,
  initialPricing = {},
  onFetchPricing,
}: PricingProviderProps) {
  const { organizationId, companyId, organization, company } = useOrganization();
  
  const [state, setState] = useState<PricingState>({
    ...defaultPricingState,
    ...initialPricing,
  });

  // ============================================
  // Fetch pricing on context change
  // ============================================

  useEffect(() => {
    if (!organizationId || !companyId) return;

    // Try to get pricing from organization/company first
    if (organization && company) {
      const priceListId = company.priceListId ?? organization.priceListId;
      
      setState(prev => ({
        ...prev,
        priceListId,
        creditLimit: organization.creditLimit,
        currentBalance: organization.currentBalance,
        availableCredit: organization.creditLimit - organization.currentBalance,
        paymentTerms: organization.paymentTerms,
        discountGroupId: company.discountGroupId ?? organization.discountGroupId ?? null,
      }));
    }

    // Fetch full pricing if handler provided
    if (onFetchPricing) {
      onFetchPricing(organizationId, companyId)
        .then(pricing => {
          setState(pricing);
          eventBus.emit('pricing:context-changed', {
            priceListId: pricing.priceListId ?? '',
            currency: pricing.currency,
            discountGroupId: pricing.discountGroupId ?? undefined,
          });
        })
        .catch(console.error);
    }
  }, [organizationId, companyId, organization, company, onFetchPricing]);

  // ============================================
  // Listen for pricing invalidation
  // ============================================

  useEffect(() => {
    const unsubscribe = eventBus.subscribe('pricing:context-invalidated', () => {
      if (onFetchPricing && organizationId && companyId) {
        onFetchPricing(organizationId, companyId)
          .then(setState)
          .catch(console.error);
      }
    });

    return unsubscribe;
  }, [onFetchPricing, organizationId, companyId]);

  // ============================================
  // Helper Functions
  // ============================================

  const formatPrice = useCallback(
    (amount: number, options: FormatPriceOptions = {}): string => {
      const {
        showCurrency = true,
        includeTax = state.showPricesWithTax,
        decimals = 2,
      } = options;

      let finalAmount = amount;
      
      if (includeTax && state.taxRate > 0) {
        finalAmount = amount * (1 + state.taxRate / 100);
      }

      const formatted = new Intl.NumberFormat(state.locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(finalAmount);

      if (showCurrency) {
        const symbol = currencySymbols[state.currency] ?? state.currency;
        return `${symbol}${formatted}`;
      }

      return formatted;
    },
    [state.locale, state.currency, state.showPricesWithTax, state.taxRate]
  );

  const calculateDiscount = useCallback(
    (productId: string, quantity: number, basePrice: number): number => {
      let totalDiscount = 0;

      for (const rule of state.discountRules) {
        // Check if rule is currently valid
        if (rule.validFrom && new Date(rule.validFrom) > new Date()) continue;
        if (rule.validTo && new Date(rule.validTo) < new Date()) continue;

        // Check quantity threshold
        if (rule.minQuantity && quantity < rule.minQuantity) continue;

        // Check if rule applies to this product
        const applies =
          rule.type === 'product' && rule.targetId === productId ||
          rule.type === 'quantity' && quantity >= (rule.minQuantity ?? 0);

        if (applies) {
          if (rule.discountType === 'percentage') {
            totalDiscount += (basePrice * quantity * rule.value) / 100;
          } else {
            totalDiscount += rule.value * quantity;
          }
        }
      }

      return totalDiscount;
    },
    [state.discountRules]
  );

  const getEffectivePrice = useCallback(
    (productId: string, quantity: number, basePrice: number): number => {
      const discount = calculateDiscount(productId, quantity, basePrice);
      const subtotal = basePrice * quantity - discount;
      return Math.max(0, subtotal);
    },
    [calculateDiscount]
  );

  const hasSufficientCredit = useCallback(
    (amount: number): boolean => {
      if (state.availableCredit === null) return true; // No credit limit
      return state.availableCredit >= amount;
    },
    [state.availableCredit]
  );

  const refreshPricing = useCallback(async (): Promise<void> => {
    if (!onFetchPricing || !organizationId || !companyId) return;
    
    const pricing = await onFetchPricing(organizationId, companyId);
    setState(pricing);
    
    eventBus.emit('pricing:context-changed', {
      priceListId: pricing.priceListId ?? '',
      currency: pricing.currency,
      discountGroupId: pricing.discountGroupId ?? undefined,
    });
  }, [onFetchPricing, organizationId, companyId]);

  // ============================================
  // Update credit when payment is made
  // ============================================

  useEffect(() => {
    const unsubscribe = eventBus.subscribe('order:created', () => {
      // Credit will be updated on next pricing refresh
      refreshPricing().catch(console.error);
    });

    return unsubscribe;
  }, [refreshPricing]);

  // ============================================
  // Context Value
  // ============================================

  const value = useMemo<PricingContextValue>(
    () => ({
      ...state,
      formatPrice,
      calculateDiscount,
      getEffectivePrice,
      hasSufficientCredit,
      refreshPricing,
    }),
    [state, formatPrice, calculateDiscount, getEffectivePrice, hasSufficientCredit, refreshPricing]
  );

  return (
    <PricingContext.Provider value={value}>
      {children}
    </PricingContext.Provider>
  );
}

// ============================================
// Hooks
// ============================================

export function usePricing(): PricingContextValue {
  const context = useContext(PricingContext);
  if (!context) {
    throw new Error('usePricing must be used within a PricingProvider');
  }
  return context;
}

export function useCurrency(): { currency: string; symbol: string; locale: string } {
  const { currency, currencySymbol, locale } = usePricing();
  return { currency, symbol: currencySymbol, locale };
}

export function useFormatPrice(): (amount: number, options?: FormatPriceOptions) => string {
  const { formatPrice } = usePricing();
  return formatPrice;
}

export function useCreditInfo(): {
  creditLimit: number | null;
  currentBalance: number | null;
  availableCredit: number | null;
  hasSufficientCredit: (amount: number) => boolean;
} {
  const { creditLimit, currentBalance, availableCredit, hasSufficientCredit } = usePricing();
  return { creditLimit, currentBalance, availableCredit, hasSufficientCredit };
}
