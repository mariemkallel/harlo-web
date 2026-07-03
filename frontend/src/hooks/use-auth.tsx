import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { setUnauthorizedHandler } from '../api/client';

interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  setAuth: (token: string, user: AuthUser) => void;
  clearAuth: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredAuth(): { token: string; user: AuthUser } | null {
  try {
    const token = localStorage.getItem('harlo_token');
    const raw = localStorage.getItem('harlo_user');
    if (!token || !raw) return null;
    return { token, user: JSON.parse(raw) as AuthUser };
  } catch {
    return null;
  }
}

function AuthProvider({ children }: { children: ReactNode }) {
  const stored = getStoredAuth();
  const [token, setToken] = useState<string | null>(stored?.token ?? null);
  const [user, setUser] = useState<AuthUser | null>(stored?.user ?? null);

  function setAuth(newToken: string, newUser: AuthUser) {
    localStorage.setItem('harlo_token', newToken);
    localStorage.setItem('harlo_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function clearAuth() {
    localStorage.removeItem('harlo_token');
    localStorage.removeItem('harlo_user');
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    setUnauthorizedHandler(clearAuth);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, setAuth, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export { AuthProvider, useAuth };
export type { AuthUser };
