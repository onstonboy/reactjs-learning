import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types';
import { fetchMe, logout as apiLogout } from '../api/authApi';
import { onSessionExpired } from '../api/client';
import { queryClient } from '../api/queryClient';

export type AuthState =
  | { status: 'loading' }
  | { status: 'unauthenticated'; message?: string }
  | { status: 'authenticated'; user: User };

interface AuthContextValue {
  state: AuthState;
  setAuthenticated: (user: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const authChannel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('auth') : null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then(({ user }) => {
        if (!cancelled) setState({ status: 'authenticated', user });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'unauthenticated' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    onSessionExpired(() => {
      if (stateRef.current.status === 'authenticated') {
        queryClient.clear();
        setState({
          status: 'unauthenticated',
          message: 'Your session has expired',
        });
      }
    });
  }, []);

  useEffect(() => {
    if (!authChannel) return;
    const handler = (event: MessageEvent) => {
      if (event.data === 'logout') {
        queryClient.clear();
        setState({ status: 'unauthenticated' });
      }
    };
    authChannel.addEventListener('message', handler);
    return () => authChannel.removeEventListener('message', handler);
  }, []);

  const setAuthenticated = useCallback((user: User) => {
    setState({ status: 'authenticated', user });
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // even if the API call fails, clear local state
    }
    queryClient.clear();
    authChannel?.postMessage('logout');
    setState({ status: 'unauthenticated' });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { user } = await fetchMe();
      setState({ status: 'authenticated', user });
    } catch {
      // keep current state; the 401 flow handles expiry
    }
  }, []);

  const value = useMemo(
    () => ({ state, setAuthenticated, logout, refreshUser }),
    [state, setAuthenticated, logout, refreshUser],
  );

  if (state.status === 'loading') {
    return (
      <div className="loading-screen" role="status">
        <p>Restoring your session…</p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
