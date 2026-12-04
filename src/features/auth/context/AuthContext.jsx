import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import authService from '../../../services/authService.js';

const AuthContext = createContext(null);

/**
 * AuthProvider — wraps the app and supplies authentication state.
 *
 * Exposes:
 *   • user          – current user object (or null)
 *   • isAuthenticated
 *   • isLoading     – true while a login / signup is in progress
 *   • error         – last auth error message (or null)
 *   • login(email, password)
 *   • signup(name, email, password)
 *   • googleSignIn()
 *   • logout()
 *   • clearError()
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // true during initial session restore
  const [error, setError] = useState(null);

  // ── restore session on mount ────────────────────────────────
  useEffect(() => {
    try {
      const session = authService.getSession();
      if (session?.user) {
        setUser(session.user);
      }
    } catch {
      // corrupted session — start fresh
      authService.logout();
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── actions ──────────────────────────────────────────────────

  const login = useCallback(async (email, password) => {
    setError(null);
    setIsLoading(true);
    try {
      const { user: loggedInUser } = await authService.login(email, password);
      setUser(loggedInUser);
      return loggedInUser;
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signup = useCallback(async (name, email, password) => {
    setError(null);
    setIsLoading(true);
    try {
      const { user: newUser } = await authService.signup(name, email, password);
      setUser(newUser);
      return newUser;
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const googleSignIn = useCallback(async () => {
    setError(null);
    setIsLoading(true);
    try {
      const { user: gUser } = await authService.googleSignIn();
      setUser(gUser);
      return gUser;
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      error,
      login,
      signup,
      googleSignIn,
      logout,
      clearError,
    }),
    [user, isLoading, error, login, signup, googleSignIn, logout, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
