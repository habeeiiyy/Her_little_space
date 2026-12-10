import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { useSessionStorage } from '../hooks/useSessionStorage';
import type { UserId } from '../types';
import {
  GENTLE_PASSPHRASE_ERROR,
  USER_PROFILES,
  isValidUserId,
  validateUserPassphrase,
  type UserProfile,
} from '../utils/auth';
import {
  SESSION_USER_KEY,
  clearAuthenticatedSession,
} from '../utils/storageKeys';

export interface LoginResult {
  ok: boolean;
  error?: string;
}

export interface AuthContextValue {
  currentUser: UserId | null;
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
  login: (user: UserId, passphrase: string) => LoginResult;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [rawSessionUser, setRawSessionUser, clearSessionUser] =
    useSessionStorage<UserId | null>(SESSION_USER_KEY, null);

  const currentUser: UserId | null = isValidUserId(rawSessionUser)
    ? rawSessionUser
    : null;

  const userProfile = currentUser ? USER_PROFILES[currentUser] : null;

  const login = useCallback(
    (user: UserId, passphrase: string): LoginResult => {
      if (!validateUserPassphrase(user, passphrase)) {
        return {
          ok: false,
          error: GENTLE_PASSPHRASE_ERROR,
        };
      }
      setRawSessionUser(user);
      return { ok: true };
    },
    [setRawSessionUser],
  );

  const logout = useCallback(() => {
    clearAuthenticatedSession(currentUser);
    clearSessionUser();
  }, [clearSessionUser, currentUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      userProfile,
      isAuthenticated: currentUser !== null,
      login,
      logout,
    }),
    [currentUser, userProfile, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
