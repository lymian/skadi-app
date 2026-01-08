import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode, FC } from 'react';
import { authApi } from '../api/auth';
import type { AuthResponse, LoginRequest, RegisterRequest } from '../api/auth';

interface User {
  username: string;
  rol: 'admin' | 'operador' | 'consulta';
  empresaId: number;
  empresaNombre: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('skadi_token');
    const storedUser = localStorage.getItem('skadi_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const handleAuthResponse = (response: AuthResponse) => {
    const userData: User = {
      username: response.username,
      rol: response.rol,
      empresaId: response.empresaId,
      empresaNombre: response.empresaNombre,
    };

    setToken(response.token);
    setUser(userData);

    localStorage.setItem('skadi_token', response.token);
    localStorage.setItem('skadi_user', JSON.stringify(userData));
  };

  const login = async (data: LoginRequest): Promise<void> => {
    const response = await authApi.login(data);
    handleAuthResponse(response);
  };

  const register = async (data: RegisterRequest): Promise<void> => {
    const response = await authApi.register(data);
    handleAuthResponse(response);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('skadi_token');
    localStorage.removeItem('skadi_user');
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token,
    isLoading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
