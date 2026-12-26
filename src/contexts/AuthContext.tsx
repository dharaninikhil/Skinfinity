// src/contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

// Allowed skin types (adjust values to match your UI)
export type SkinType = 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive' | 'other';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, skinType?: SkinType) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, fullName: string, skinType?: SkinType) => {
    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) throw signUpError;

    if (!data?.user) return;

    // When email confirmation is enabled, signUp returns a user but no session.
    // Don't try to insert a profile here (RLS requires a session) — the profile
    // can be created on the first sign-in instead.
    if (!data?.session) {
      console.info('Account created. Confirm your email before signing in.');
      return;
    }

    const profile = {
      id: data.user.id,
      full_name: fullName,
      // snake_case to match the profiles table
      skin_type: skinType ?? null,
    };

    const { error: insertError } = await supabase
      .from('profiles')
      .upsert(profile, { onConflict: 'id' });

    if (insertError) {
      // The account exists — don't fail the whole flow. Surface it in the console.
      console.error('Could not create profile row:', insertError);
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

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
