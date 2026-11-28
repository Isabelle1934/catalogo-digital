import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { endSession, hasValidSession, startSession, verifyLogin } from '../services/authService';

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Autenticação apenas demonstrativa — veja services/authService.ts */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setAuthenticated] = useState(hasValidSession);

  const login = useCallback(async (username: string, password: string) => {
    const ok = await verifyLogin(username, password);
    if (ok) {
      startSession();
      setAuthenticated(true);
    }
    return ok;
  }, []);

  const logout = useCallback(() => {
    endSession();
    setAuthenticated(false);
  }, []);

  const value = useMemo(() => ({ isAuthenticated, login, logout }), [isAuthenticated, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>.');
  return ctx;
}
