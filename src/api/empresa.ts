import api from './axios';

export interface EmpresaDTO {
  id?: number;
  nombre: string;
  ruc: string;
  direccion: string;
  telefono: string;
  email: string;
  createdAt?: string;
}

export const empresaApi = {
  // GET /empresas/me - Obtener datos de la empresa actual
  getMe: async (): Promise<EmpresaDTO> => {
    const response = await api.get<EmpresaDTO>('/empresas/me');
    return response.data;
  },

  // PUT /empresas/me - Actualizar datos de la empresa
  updateMe: async (data: Partial<EmpresaDTO>): Promise<EmpresaDTO> => {
    const response = await api.put<EmpresaDTO>('/empresas/me', data);
    return response.data;
  },
};
