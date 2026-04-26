import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as sb from '../services/supabaseService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // profile data from `profiles` table
  const [session, setSession] = useState(null);  // Supabase auth session
  const [isLoading, setIsLoading] = useState(true);

  // ─── On mount: listen for changes ───
  useEffect(() => {
    let mounted = true;
    
    // Add a safety timeout to force loading to false if Supabase hangs
    const fallbackTimer = setTimeout(() => {
      if (mounted) setIsLoading(false);
    }, 5000);

    const { data: { subscription } } = sb.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;
      
      setSession(newSession);
      
      if (newSession?.user) {
        // Fetch profile asynchronously to avoid deadlocking Supabase's auth lock
        Promise.resolve().then(async () => {
          try {
            const profile = await sb.getProfile(newSession.user.id);
            if (mounted) setUser(profile);
          } catch (err) {
            console.error("Failed to load profile:", err);
            if (mounted) setUser(null);
          }
        });
      } else {
        if (mounted) setUser(null);
      }
      
      if (mounted) {
        setIsLoading(false);
        clearTimeout(fallbackTimer);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(fallbackTimer);
      subscription.unsubscribe();
    };
  }, []);

  // ─── LOGIN ─────────────────────────────────
  const login = useCallback(async (email, password) => {
    const data = await sb.signIn({ email, password });
    const profile = await sb.getProfile(data.user.id);
    setUser(profile);
    setSession(data.session);
    return profile;
  }, []);

  // ─── REGISTER ──────────────────────────────
  const register = useCallback(async (name, email, password, phone) => {
    const data = await sb.signUp({ name, email, password, phone });
    // Auto-login after register if email confirmation is disabled
    if (data.session) {
      const profile = await sb.getProfile(data.user.id);
      setUser(profile);
      setSession(data.session);
      return profile;
    }
    return data.user;
  }, []);

  // ─── LOGOUT ────────────────────────────────
  const logout = useCallback(async () => {
    // Clear local state instantly for immediate UI response
    setUser(null);
    setSession(null);
    
    try {
      // Run the network request in the background
      await sb.signOut();
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, []);

  // ─── DELETE ACCOUNT ────────────────────────
  const deleteAccount = useCallback(async () => {
    if (user?.id) {
      await sb.deleteAccount(user.id);
    }
    setUser(null);
    setSession(null);
  }, [user]);

  // ─── UPDATE USER (local + database) ────────
  const updateUser = useCallback(async (updates) => {
    if (!user?.id) return;
    const updated = await sb.updateProfile(user.id, updates);
    setUser(updated);
    return updated;
  }, [user]);

  // ─── SET ACTIVE ROLE ──────────────────────
  const setActiveRole = useCallback(async (role) => {
    if (!user?.id) return;
    try {
      const updated = await sb.updateActiveRole(user.id, role);
      setUser(updated);
    } catch {
      // Fallback: update locally
      setUser(prev => ({ ...prev, active_role: role }));
    }
  }, [user]);

  const value = {
    user,
    session,
    isLoading,
    isAuthenticated: !!session,
    login,
    register,
    logout,
    deleteAccount,
    updateUser,
    setActiveRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
