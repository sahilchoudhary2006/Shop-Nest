import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../services/api';
import {
  getCurrentUser,
  googleLogin as googleLoginApi,
  loginUser as loginApi,
  registerUser as registerApi,
} from '../services/authService';

const AuthContext = createContext(null);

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
  const [user, setUser] = useState(() => readStoredUser());
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const skipNextSyncRef = useRef(false);

  const persistSession = useCallback((authPayload) => {
    const { token: jwtToken, _id, name, email, role } = authPayload;
    const safeUser = { _id, name, email, role };
    localStorage.setItem(TOKEN_STORAGE_KEY, jwtToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
    skipNextSyncRef.current = true;
    setToken(jwtToken);
    setUser(safeUser);
    return safeUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    const handleStorage = (event) => {
      if (event.key === TOKEN_STORAGE_KEY || event.key === USER_STORAGE_KEY) {
        setToken(localStorage.getItem(TOKEN_STORAGE_KEY));
        setUser(readStoredUser());
      }
    };
    window.addEventListener('shopnest:unauthorized', handleUnauthorized);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('shopnest:unauthorized', handleUnauthorized);
      window.removeEventListener('storage', handleStorage);
    };
  }, [logout]);

  useEffect(() => {
    if (!token) return undefined;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return undefined;
    }
    let active = true;

    getCurrentUser()
      .then((profile) => {
        if (!active || !profile?._id) return;
        const safeUser = {
          _id: profile._id,
          name: profile.name,
          email: profile.email,
          role: profile.role,
        };
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
        setUser(safeUser);
      })
      .catch(() => {
        // 401 is handled globally by the axios interceptor; keep session on transient network/cold-start errors.
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(
    async (credentials) => {
      const data = await loginApi(credentials);
      return persistSession(data);
    },
    [persistSession]
  );

  const register = useCallback(
    async (details) => {
      const data = await registerApi(details);
      return persistSession(data);
    },
    [persistSession]
  );

  const loginWithGoogle = useCallback(
    async (credential) => {
      const data = await googleLoginApi(credential);
      return persistSession(data);
    },
    [persistSession]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      loginWithGoogle,
      logout,
    }),
    [user, token, login, register, loginWithGoogle, logout]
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
