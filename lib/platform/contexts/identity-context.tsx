/**
 * @platform/contexts - Identity Context
 * Manages user identity and authentication state
 */

'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { eventBus } from '../event-bus';
import type {
  IdentityState,
  IdentityActions,
  SignInCredentials,
  AuthResult,
  AuthState,
  TokenClaims,
} from '../types/context';
import type { User, UserPreferences } from '../types/domain/user';

// ============================================
// Types
// ============================================

interface IdentityContextValue extends IdentityState, IdentityActions {}

type IdentityAction =
  | { type: 'SET_LOADING' }
  | { type: 'SET_AUTHENTICATED'; payload: { user: User; claims: TokenClaims } }
  | { type: 'SET_ANONYMOUS' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'UPDATE_USER'; payload: Partial<User> }
  | { type: 'UPDATE_PREFERENCES'; payload: UserPreferences }
  | { type: 'SYNC_STATE'; payload: Partial<IdentityState> };

// ============================================
// Initial State
// ============================================

const initialState: IdentityState = {
  userId: null,
  email: null,
  name: null,
  avatar: null,
  authState: 'loading',
  user: null,
  preferences: null,
  claims: null,
};

// ============================================
// Reducer
// ============================================

function identityReducer(state: IdentityState, action: IdentityAction): IdentityState {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        authState: 'loading',
      };

    case 'SET_AUTHENTICATED':
      return {
        ...state,
        authState: 'authenticated',
        userId: action.payload.user.id,
        email: action.payload.user.email,
        name: action.payload.user.name,
        avatar: action.payload.user.avatar ?? null,
        user: action.payload.user,
        claims: action.payload.claims,
      };

    case 'SET_ANONYMOUS':
      return {
        ...initialState,
        authState: 'anonymous',
      };

    case 'SET_ERROR':
      return {
        ...state,
        authState: 'error',
      };

    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
        name: action.payload.name ?? state.name,
        email: action.payload.email ?? state.email,
        avatar: action.payload.avatar ?? state.avatar,
      };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        preferences: action.payload,
      };

    case 'SYNC_STATE':
      return {
        ...state,
        ...action.payload,
      };

    default:
      return state;
  }
}

// ============================================
// Context
// ============================================

const IdentityContext = createContext<IdentityContextValue | null>(null);

// ============================================
// Provider Props
// ============================================

interface IdentityProviderProps {
  children: React.ReactNode;
  initialUser?: User | null;
  initialClaims?: TokenClaims | null;
  onSignIn?: (credentials: SignInCredentials) => Promise<AuthResult>;
  onSignOut?: () => Promise<void>;
  onRefreshToken?: () => Promise<void>;
  onUpdateProfile?: (data: Partial<User>) => Promise<User>;
  onUpdatePreferences?: (prefs: Partial<UserPreferences>) => Promise<UserPreferences>;
}

// ============================================
// Provider
// ============================================

export function IdentityProvider({
  children,
  initialUser = null,
  initialClaims = null,
  onSignIn,
  onSignOut,
  onRefreshToken,
  onUpdateProfile,
  onUpdatePreferences,
}: IdentityProviderProps) {
  // Initialize with provided user or anonymous
  const getInitialState = (): IdentityState => {
    if (initialUser && initialClaims) {
      return {
        userId: initialUser.id,
        email: initialUser.email,
        name: initialUser.name,
        avatar: initialUser.avatar ?? null,
        authState: 'authenticated',
        user: initialUser,
        preferences: null,
        claims: initialClaims,
      };
    }
    return { ...initialState, authState: 'anonymous' };
  };

  const [state, dispatch] = useReducer(identityReducer, getInitialState());
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ============================================
  // Event Bus Sync
  // ============================================

  useEffect(() => {
    // Subscribe to auth events from other tabs
    const unsubscribeSessionExpired = eventBus.subscribe('auth:session-expired', () => {
      dispatch({ type: 'SET_ANONYMOUS' });
    });

    const unsubscribeTokenRefreshed = eventBus.subscribe('auth:token-refreshed', () => {
      // Token was refreshed in another tab, sync state if needed
      dispatch({ type: 'SYNC_STATE', payload: { authState: 'authenticated' } });
    });

    const unsubscribeStateChanged = eventBus.subscribe('auth:state-changed', (payload) => {
      if (payload.authState === 'anonymous') {
        dispatch({ type: 'SET_ANONYMOUS' });
      }
    });

    return () => {
      unsubscribeSessionExpired();
      unsubscribeTokenRefreshed();
      unsubscribeStateChanged();
    };
  }, []);

  // ============================================
  // Actions
  // ============================================

  const signIn = useCallback(
    async (credentials: SignInCredentials): Promise<AuthResult> => {
      dispatch({ type: 'SET_LOADING' });
      eventBus.emit('auth:sign-in-started');

      try {
        if (!onSignIn) {
          throw new Error('onSignIn handler not provided');
        }

        const result = await onSignIn(credentials);

        if (result.success && result.user) {
          // Note: claims should come from the auth handler
          const claims: TokenClaims = {
            sub: result.user.id,
            email: result.user.email,
            name: result.user.name,
            iss: '',
            aud: [],
            exp: 0,
            iat: Date.now(),
            channel: 'B2B',
            organizations: [],
            roles: [],
            permissions: [],
          };

          dispatch({ type: 'SET_AUTHENTICATED', payload: { user: result.user, claims } });
          eventBus.emit('auth:sign-in-success', { userId: result.user.id, email: result.user.email });
          eventBus.emit('auth:state-changed', { 
            userId: result.user.id, 
            authState: 'authenticated' 
          });

          return result;
        }

        if (result.requiresMfa) {
          eventBus.emit('auth:mfa-required', { method: 'totp' });
          return result;
        }

        dispatch({ type: 'SET_ERROR', payload: result.error || 'Sign in failed' });
        eventBus.emit('auth:sign-in-failed', { error: result.error || 'Unknown error' });
        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Sign in failed';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        eventBus.emit('auth:sign-in-failed', { error: errorMessage });
        return { success: false, error: errorMessage };
      }
    },
    [onSignIn]
  );

  const signOut = useCallback(async (): Promise<void> => {
    try {
      if (onSignOut) {
        await onSignOut();
      }

      // Clear any refresh timers
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }

      dispatch({ type: 'SET_ANONYMOUS' });
      eventBus.emit('auth:sign-out', { reason: 'user' });
      eventBus.emit('auth:state-changed', { userId: null, authState: 'anonymous' });
    } catch (error) {
      console.error('Sign out error:', error);
      // Still clear local state even if server call fails
      dispatch({ type: 'SET_ANONYMOUS' });
      eventBus.emit('auth:sign-out', { reason: 'force' });
    }
  }, [onSignOut]);

  const refreshToken = useCallback(async (): Promise<void> => {
    try {
      if (onRefreshToken) {
        await onRefreshToken();
        eventBus.emit('auth:token-refreshed');
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      eventBus.emit('auth:token-refresh-failed', { 
        error: error instanceof Error ? error.message : 'Refresh failed' 
      });
      // Session expired, sign out
      dispatch({ type: 'SET_ANONYMOUS' });
      eventBus.emit('auth:session-expired');
    }
  }, [onRefreshToken]);

  const updateProfile = useCallback(
    async (data: Partial<User>): Promise<User> => {
      if (!onUpdateProfile) {
        throw new Error('onUpdateProfile handler not provided');
      }

      const updatedUser = await onUpdateProfile(data);
      dispatch({ type: 'UPDATE_USER', payload: updatedUser });
      return updatedUser;
    },
    [onUpdateProfile]
  );

  const updatePreferences = useCallback(
    async (prefs: Partial<UserPreferences>): Promise<UserPreferences> => {
      if (!onUpdatePreferences) {
        throw new Error('onUpdatePreferences handler not provided');
      }

      const updatedPrefs = await onUpdatePreferences(prefs);
      dispatch({ type: 'UPDATE_PREFERENCES', payload: updatedPrefs });
      return updatedPrefs;
    },
    [onUpdatePreferences]
  );

  // ============================================
  // Context Value
  // ============================================

  const value = useMemo<IdentityContextValue>(
    () => ({
      ...state,
      signIn,
      signOut,
      refreshToken,
      updateProfile,
      updatePreferences,
    }),
    [state, signIn, signOut, refreshToken, updateProfile, updatePreferences]
  );

  return (
    <IdentityContext.Provider value={value}>
      {children}
    </IdentityContext.Provider>
  );
}

// ============================================
// Hook
// ============================================

export function useIdentity(): IdentityContextValue {
  const context = useContext(IdentityContext);
  if (!context) {
    throw new Error('useIdentity must be used within an IdentityProvider');
  }
  return context;
}

// ============================================
// Selector Hooks
// ============================================

export function useUser(): User | null {
  const { user } = useIdentity();
  return user;
}

export function useAuthState(): AuthState {
  const { authState } = useIdentity();
  return authState;
}

export function useIsAuthenticated(): boolean {
  const { authState } = useIdentity();
  return authState === 'authenticated';
}

export function useUserId(): string | null {
  const { userId } = useIdentity();
  return userId;
}
