import api from './axios';

export interface UsuarioDTO {
  id?: number;
  username: string;
  password?: string; // writeOnly
  rol?: 'admin' | 'operador' | 'consulta';
}

export const usuariosApi = {
  getAll: async (): Promise<UsuarioDTO[]> => {
    const response = await api.get<UsuarioDTO[]>('/usuarios');
    return response.data;
  },

  getById: async (id: number): Promise<UsuarioDTO> => {
    const response = await api.get<UsuarioDTO>(`/usuarios/${id}`);
    return response.data;
  },

  create: async (data: UsuarioDTO): Promise<UsuarioDTO> => {
    const response = await api.post<UsuarioDTO>('/usuarios', data);
    return response.data;
  },

  update: async (id: number, data: UsuarioDTO): Promise<UsuarioDTO> => {
    const response = await api.put<UsuarioDTO>(`/usuarios/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/usuarios/${id}`);
  },
};
