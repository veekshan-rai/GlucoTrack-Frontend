import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  setUnauthorizedHandler,
} from '../services/api.js';
import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState('');

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
      setAuthNotice('Your session has expired. Please sign in again.');
    });

    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const result = await authService.getMe();
        const verifiedUser = result?.data?.user;
        if (!verifiedUser?.id) {
          throw new Error('Invalid session payload');
        }

        const cachedUser = readStoredUser();
        const mergedUser =
          cachedUser && cachedUser.id === verifiedUser.id
            ? { ...cachedUser, ...verifiedUser }
            : verifiedUser;

        if (isMounted) {
          setUser(mergedUser);
        }
      } catch {
        clearSession();
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [clearSession]);

  const register = useCallback(async ({ name, email, password }) => {
    setAuthNotice('');
    const result = await authService.register({ name, email, password });
    return result;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setAuthNotice('');
    const result = await authService.login({ email, password });
    const token = result?.data?.token;
    const loggedInUser = result?.data?.user;

    if (!token || !loggedInUser) {
      throw new Error('Invalid login response from server.');
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return result;
  }, []);

  const logout = useCallback(() => {
    setAuthNotice('');
    clearSession();
  }, [clearSession]);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice('');
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      authNotice,
      clearAuthNotice,
      login,
      register,
      logout,
    }),
    [user, isLoading, authNotice, clearAuthNotice, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
