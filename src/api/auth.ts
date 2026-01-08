import api from './axios';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  empresaNombre: string;
  username: string;
  password: string;
  rol?: string;
}

export interface AuthResponse {
  token: string;
  empresaId: number;
  empresaNombre: string;
  username: string;
  rol: 'admin' | 'operador' | 'consulta';
}

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  getMe: async (): Promise<AuthResponse> => {
    const response = await api.get<AuthResponse>('/auth/me');
    return response.data;
  },
};
