import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { insforge } from '../lib/insforge';
import { UserSchema } from '@insforge/shared-schemas';
import { DbProfile } from '../types/database';

interface AuthContextType {
  user: UserSchema | null;
  profile: DbProfile | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSchema | null>(null);
  const [profile, setProfile] = useState<DbProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await insforge.database
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error || !data) {
        return null;
      }
      return data as DbProfile;
    } catch {
      return null;
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const { data } = await insforge.auth.getCurrentUser();
      const currentUser = data?.user || null;
      setUser(currentUser);

      if (currentUser) {
        const userProfile = await fetchProfile(currentUser.id);
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [fetchProfile]);

  useEffect(() => {
    refreshAuth();

    const unsubscribe = insforge.auth.onAuthStateChange(() => {
      refreshAuth();
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [refreshAuth]);

  const signIn = async (email: string, password: string): Promise<{ error: string | null }> => {
    try {
      setLoading(true);
      const { data, error } = await insforge.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data?.user) {
        setLoading(false);
        return { error: error?.message || 'Invalid email or password.' };
      }

      setUser(data.user);
      const userProfile = await fetchProfile(data.user.id);
      setProfile(userProfile);
      setLoading(false);

      if (userProfile?.role !== 'admin') {
        return {
          error:
            'Access denied. This account does not have administrator privileges for Fieldbitez CMS.',
        };
      }

      return { error: null };
    } catch (err: unknown) {
      setLoading(false);
      return {
        error: err instanceof Error ? err.message : 'Authentication failed.',
      };
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await insforge.auth.signOut();
    } finally {
      setUser(null);
      setProfile(null);
      setLoading(false);
    }
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        signIn,
        signOut,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
