// src/contexts/AuthContext.tsx
// JWT auth against the Skinfinity Spring Boot backend (src/lib/api.ts).
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { authApi, getToken, setToken, clearToken, ApiError } from '../lib/api';
import type { AuthUser } from '../lib/api';

// Allowed skin types (values match the backend registration payload)
export type SkinType = 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive' | 'other';

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, skinType?: SkinType) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the session from the stored token on boot.
  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const token = getToken();
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const me = await authApi.me();
        if (mounted) setUser(me);
      } catch (e) {
        // Token missing/expired/invalid — drop it and stay signed out.
        if (e instanceof ApiError && e.status !== 0) {
          clearToken();
        } else if (e instanceof ApiError && e.status === 0) {
          // Backend unreachable — keep the token so the user can retry, but
          // still treat them as signed out for this session.
        }
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { token, user: authUser } = await authApi.login(email, password);
    setToken(token);
    setUser(authUser);
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string, skinType?: SkinType) => {
    const { token, user: authUser } = await authApi.register(email, password, fullName, skinType ?? 'other');
    setToken(token);
    setUser(authUser);
  }, []);

  const signOut = useCallback(async () => {
    clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
