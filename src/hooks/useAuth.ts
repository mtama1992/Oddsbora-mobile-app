import { useState, useEffect } from 'react';
import { authService } from '@/services/supabase';

interface User {
  id: string;
  phone?: string;
  email?: string;
  user_metadata?: any;
  [key: string]: any;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

/**
 * Custom hook for managing Supabase authentication state
 * Handles session management, user state, and authentication events
 */
export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Check for existing session on mount
    checkSession();

    // Subscribe to auth changes
    const { data: authListener } = authService.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);

        if (event === 'SIGNED_IN' && session?.user) {
          setAuthState({
            user: session.user,
            loading: false,
            error: null,
          });
        } else if (event === 'SIGNED_OUT') {
          setAuthState({
            user: null,
            loading: false,
            error: null,
          });
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          setAuthState({
            user: session.user,
            loading: false,
            error: null,
          });
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    try {
      const { data, error } = await authService.getSession();

      if (error) {
        throw error;
      }

      if (data?.session?.user) {
        setAuthState({
          user: data.session.user,
          loading: false,
          error: null,
        });
      } else {
        setAuthState({
          user: null,
          loading: false,
          error: null,
        });
      }
    } catch (err: any) {
      console.error('Session check error:', err);
      setAuthState({
        user: null,
        loading: false,
        error: err.message,
      });
    }
  };

  const signOut = async () => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true }));
      const { error } = await authService.signOut();

      if (error) {
        throw error;
      }

      setAuthState({
        user: null,
        loading: false,
        error: null,
      });

      return { success: true };
    } catch (err: any) {
      console.error('Sign out error:', err);
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: err.message,
      }));
      return { success: false, error: err.message };
    }
  };

  const updateProfile = async (updates: Record<string, any>) => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true }));
      const { data, error } = await authService.updateProfile({ data: updates });

      if (error) {
        throw error;
      }

      if (data?.user) {
        setAuthState({
          user: data.user,
          loading: false,
          error: null,
        });
      }

      return { success: true, user: data?.user };
    } catch (err: any) {
      console.error('Update profile error:', err);
      setAuthState((prev) => ({
        ...prev,
        loading: false,
        error: err.message,
      }));
      return { success: false, error: err.message };
    }
  };

  const refreshSession = async () => {
    try {
      const { data, error } = await authService.getSession();

      if (error) {
        throw error;
      }

      if (data?.session?.user) {
        setAuthState({
          user: data.session.user,
          loading: false,
          error: null,
        });
      }

      return { success: true };
    } catch (err: any) {
      console.error('Refresh session error:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    user: authState.user,
    loading: authState.loading,
    error: authState.error,
    isAuthenticated: !!authState.user,
    signOut,
    updateProfile,
    refreshSession,
  };
}
