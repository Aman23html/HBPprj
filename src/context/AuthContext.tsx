import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../config/supabase';
import { signOut as authSignOut } from '../services/authService';
import { signInWithDemoEmail } from '../services/demoAuthService';
import type { AuthAccount, AuthRole } from '../types/auth';
import { isAllowedEmail } from '../utils/domainValidation';

const RESTRICTED_MESSAGE =
  'Access restricted. Please login using your official domain email.';

type AuthContextValue = {
  session: Session | null;
  account: AuthAccount | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isSigningIn: boolean;
  setIsSigningIn: (value: boolean) => void;
  error: string | null;
  setError: (value: string | null) => void;
  signInWithDemo: (email: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function validateAndSetSession(nextSession: Session) {
      const email = nextSession.user.email;
      if (!isAllowedEmail(email)) {
        let signOutFailed = false;
        try {
          await authSignOut();
        } catch {
          signOutFailed = true;
        }
        if (active) {
          setSession(null);
          setAccount(null);
          setError(
            signOutFailed
              ? `${RESTRICTED_MESSAGE} Sign-out did not complete; please try again.`
              : RESTRICTED_MESSAGE,
          );
        }
        return;
      }

      if (!email) return;

      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', nextSession.user.id)
        .maybeSingle();

      let role: AuthRole = 'user';
      if (roleError) {
        if (active) {
          setError(
            'Signed in with User access, but role lookup failed. Apply supabase/schema.sql to enable role assignments.',
          );
        }
      } else if (roleData?.role === 'admin') {
        role = 'admin';
      }

      if (active) {
        const metadata = nextSession.user.user_metadata;
        setSession(nextSession);
        setAccount({
          email,
          fullName:
            (typeof metadata.full_name === 'string' && metadata.full_name) ||
            (typeof metadata.name === 'string' && metadata.name) ||
            'Organization Member',
          avatarUrl:
            (typeof metadata.avatar_url === 'string' && metadata.avatar_url) ||
            (typeof metadata.picture === 'string' && metadata.picture) ||
            null,
          role,
          isDemo: false,
        });
      }
    }

    async function restoreSession() {
      if (!isSupabaseConfigured) {
        if (active) {
          setError('Supabase is not configured. Add the environment variables to continue.');
          setIsInitializing(false);
        }
        return;
      }

      const { data, error: sessionError } = await supabase.auth.getSession();
      if (!active) return;

      if (sessionError) {
        setError('Unable to restore your authentication session.');
        setSession(null);
        setAccount(null);
      } else if (data.session) {
        await validateAndSetSession(data.session);
      }
      setIsInitializing(false);
    }

    void restoreSession();

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (!active) return;

        if (!nextSession) {
          setSession(null);
          setAccount(null);
          return;
        }

        setTimeout(() => {
          if (active) void validateAndSetSession(nextSession);
        }, 0);
      },
    );

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signInWithDemo = useCallback(async (email: string) => {
    setError(null);
    const demoAccount = await signInWithDemoEmail(email);
    setSession(null);
    setAccount(demoAccount);
  }, []);

  const logout = useCallback(async () => {
    setError(null);
    if (!session) {
      setAccount(null);
      return;
    }

    try {
      await authSignOut();
    } catch {
      setError('Unable to log out. Please try again.');
      return;
    }

    setSession(null);
    setAccount(null);
  }, [session]);

  const value = useMemo(
    () => ({
      session,
      account,
      isAuthenticated: account !== null,
      isInitializing,
      isSigningIn,
      setIsSigningIn,
      error,
      setError,
      signInWithDemo,
      logout,
    }),
    [
      session,
      account,
      isInitializing,
      isSigningIn,
      error,
      signInWithDemo,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
