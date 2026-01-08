import api from './axios';

export interface AlmacenDTO {
  id?: number;
  nombre: string;
  direccion?: string;
  estado?: 'activo' | 'inactivo';
}

export const almacenesApi = {
  getAll: async (): Promise<AlmacenDTO[]> => {
    const response = await api.get<AlmacenDTO[]>('/almacenes');
    return response.data;
  },

  getById: async (id: number): Promise<AlmacenDTO> => {
    const response = await api.get<AlmacenDTO>(`/almacenes/${id}`);
    return response.data;
  },

  create: async (data: AlmacenDTO): Promise<AlmacenDTO> => {
    const response = await api.post<AlmacenDTO>('/almacenes', data);
    return response.data;
  },

  update: async (id: number, data: AlmacenDTO): Promise<AlmacenDTO> => {
    const response = await api.put<AlmacenDTO>(`/almacenes/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/almacenes/${id}`);
  },
};
