/**
 * @platform/contexts - Organization Context
 * Manages B2B organization hierarchy and switching
 */

'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import { eventBus } from '../event-bus';
import { useIdentity } from './identity-context';
import type { OrganizationState, OrganizationActions } from '../types/context';
import type { Organization, Company, OrganizationMembership } from '../types/domain/organization';

// ============================================
// Types
// ============================================

interface OrganizationContextValue extends OrganizationState, OrganizationActions {}

type OrganizationAction =
  | { type: 'SET_ORGANIZATION'; payload: { 
      organization: Organization; 
      companies: Company[];
      membership: OrganizationMembership;
    }}
  | { type: 'SET_COMPANY'; payload: Company }
  | { type: 'SET_HOLDING'; payload: { id: string; name: string } }
  | { type: 'CLEAR' }
  | { type: 'SET_LOADING' }
  | { type: 'UPDATE_COMPANIES'; payload: Company[] };

// ============================================
// Initial State
// ============================================

const initialState: OrganizationState = {
  holdingId: null,
  organizationId: null,
  companyId: null,
  holding: null,
  organization: null,
  company: null,
  companies: [],
  membership: null,
  isHoldingAdmin: false,
  isOrgAdmin: false,
  canSwitchOrganization: false,
  canSwitchCompany: false,
};

// ============================================
// Reducer
// ============================================

function organizationReducer(
  state: OrganizationState,
  action: OrganizationAction
): OrganizationState {
  switch (action.type) {
    case 'SET_ORGANIZATION': {
      const { organization, companies, membership } = action.payload;
      const defaultCompany = companies.find(c => c.id === organization.companies[0]?.id) ?? companies[0];
      
      return {
        ...state,
        organizationId: organization.id,
        organization,
        companies,
        membership,
        companyId: defaultCompany?.id ?? null,
        company: defaultCompany ?? null,
        holdingId: organization.holdingId,
        isHoldingAdmin: membership.role === 'owner',
        isOrgAdmin: ['owner', 'admin'].includes(membership.role),
        canSwitchOrganization: true, // Determined by claims
        canSwitchCompany: companies.length > 1,
      };
    }

    case 'SET_COMPANY': {
      return {
        ...state,
        companyId: action.payload.id,
        company: action.payload,
      };
    }

    case 'SET_HOLDING': {
      return {
        ...state,
        holdingId: action.payload.id,
        holding: action.payload,
      };
    }

    case 'UPDATE_COMPANIES': {
      return {
        ...state,
        companies: action.payload,
        canSwitchCompany: action.payload.length > 1,
      };
    }

    case 'CLEAR':
      return initialState;

    default:
      return state;
  }
}

// ============================================
// Context
// ============================================

const OrganizationContext = createContext<OrganizationContextValue | null>(null);

// ============================================
// Provider Props
// ============================================

interface OrganizationProviderProps {
  children: React.ReactNode;
  initialOrganization?: Organization | null;
  initialCompanies?: Company[];
  initialMembership?: OrganizationMembership | null;
  onSwitchOrganization?: (organizationId: string) => Promise<{
    organization: Organization;
    companies: Company[];
    membership: OrganizationMembership;
  }>;
  onSwitchCompany?: (companyId: string) => Promise<Company>;
  onRefresh?: () => Promise<void>;
}

// ============================================
// Provider
// ============================================

export function OrganizationProvider({
  children,
  initialOrganization = null,
  initialCompanies = [],
  initialMembership = null,
  onSwitchOrganization,
  onSwitchCompany,
  onRefresh,
}: OrganizationProviderProps) {
  const { authState, claims } = useIdentity();

  const getInitialState = (): OrganizationState => {
    if (initialOrganization && initialMembership) {
      const defaultCompany = initialCompanies[0];
      return {
        holdingId: initialOrganization.holdingId,
        organizationId: initialOrganization.id,
        companyId: defaultCompany?.id ?? null,
        holding: null,
        organization: initialOrganization,
        company: defaultCompany ?? null,
        companies: initialCompanies,
        membership: initialMembership,
        isHoldingAdmin: initialMembership.role === 'owner',
        isOrgAdmin: ['owner', 'admin'].includes(initialMembership.role),
        canSwitchOrganization: (claims?.organizations?.length ?? 0) > 1,
        canSwitchCompany: initialCompanies.length > 1,
      };
    }
    return initialState;
  };

  const [state, dispatch] = useReducer(organizationReducer, getInitialState());

  // ============================================
  // Sync with Identity
  // ============================================

  useEffect(() => {
    if (authState === 'anonymous') {
      dispatch({ type: 'CLEAR' });
    }
  }, [authState]);

  // ============================================
  // Event Bus Sync
  // ============================================

  useEffect(() => {
    const unsubscribeOrgSwitched = eventBus.subscribe('organization:switched', () => {
      // Another tab switched org, refresh our state
      if (onRefresh) {
        onRefresh().catch(console.error);
      }
    });

    const unsubscribeCompanySwitched = eventBus.subscribe('company:switched', () => {
      // Another tab switched company, refresh our state
      if (onRefresh) {
        onRefresh().catch(console.error);
      }
    });

    return () => {
      unsubscribeOrgSwitched();
      unsubscribeCompanySwitched();
    };
  }, [onRefresh]);

  // ============================================
  // Actions
  // ============================================

  const switchOrganization = useCallback(
    async (organizationId: string): Promise<void> => {
      if (!onSwitchOrganization) {
        throw new Error('onSwitchOrganization handler not provided');
      }

      const currentOrgId = state.organizationId;
      
      eventBus.emit('organization:switching', { 
        from: currentOrgId, 
        to: organizationId 
      });

      try {
        const { organization, companies, membership } = await onSwitchOrganization(organizationId);
        
        dispatch({
          type: 'SET_ORGANIZATION',
          payload: { organization, companies, membership },
        });

        eventBus.emit('organization:switched', { 
          organizationId: organization.id,
          organizationName: organization.name,
        });

        // Invalidate pricing context
        eventBus.emit('pricing:context-invalidated');

      } catch (error) {
        eventBus.emit('organization:switch-failed', { 
          error: error instanceof Error ? error.message : 'Switch failed' 
        });
        throw error;
      }
    },
    [state.organizationId, onSwitchOrganization]
  );

  const switchCompany = useCallback(
    async (companyId: string): Promise<void> => {
      // First check if company exists locally
      const localCompany = state.companies.find(c => c.id === companyId);
      
      if (localCompany && !onSwitchCompany) {
        // Just switch locally without server call
        eventBus.emit('company:switching', { 
          from: state.companyId, 
          to: companyId 
        });
        
        dispatch({ type: 'SET_COMPANY', payload: localCompany });
        
        eventBus.emit('company:switched', { 
          companyId: localCompany.id,
          companyName: localCompany.name,
        });

        // Pricing may change per company
        eventBus.emit('pricing:context-invalidated');
        return;
      }

      if (!onSwitchCompany) {
        throw new Error('Company not found and onSwitchCompany handler not provided');
      }

      eventBus.emit('company:switching', { 
        from: state.companyId, 
        to: companyId 
      });

      try {
        const company = await onSwitchCompany(companyId);
        
        dispatch({ type: 'SET_COMPANY', payload: company });

        eventBus.emit('company:switched', { 
          companyId: company.id,
          companyName: company.name,
        });

        eventBus.emit('pricing:context-invalidated');

      } catch (error) {
        eventBus.emit('company:switch-failed', { 
          error: error instanceof Error ? error.message : 'Switch failed' 
        });
        throw error;
      }
    },
    [state.companies, state.companyId, onSwitchCompany]
  );

  const refreshOrganization = useCallback(async (): Promise<void> => {
    if (onRefresh) {
      await onRefresh();
      eventBus.emit('organization:data-refreshed', { 
        organizationId: state.organizationId ?? '' 
      });
    }
  }, [onRefresh, state.organizationId]);

  // ============================================
  // Context Value
  // ============================================

  const value = useMemo<OrganizationContextValue>(
    () => ({
      ...state,
      switchOrganization,
      switchCompany,
      refreshOrganization,
    }),
    [state, switchOrganization, switchCompany, refreshOrganization]
  );

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

// ============================================
// Hooks
// ============================================

export function useOrganization(): OrganizationContextValue {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
}

export function useOrganizationId(): string | null {
  const { organizationId } = useOrganization();
  return organizationId;
}

export function useCompanyId(): string | null {
  const { companyId } = useOrganization();
  return companyId;
}

export function useCompanies(): Company[] {
  const { companies } = useOrganization();
  return companies;
}

export function useActiveCompany(): Company | null {
  const { company } = useOrganization();
  return company;
}

export function useCanSwitchOrganization(): boolean {
  const { canSwitchOrganization } = useOrganization();
  return canSwitchOrganization;
}

export function useCanSwitchCompany(): boolean {
  const { canSwitchCompany } = useOrganization();
  return canSwitchCompany;
}

export function useIsOrgAdmin(): boolean {
  const { isOrgAdmin } = useOrganization();
  return isOrgAdmin;
}
