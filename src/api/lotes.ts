import api from './axios';

export interface LoteDTO {
  id?: number;
  varianteId?: number;
  codigoLote: string;
  fechaVencimiento?: string; // format: date (YYYY-MM-DD)
}

export const lotesApi = {
  getByVariante: async (varianteId: number): Promise<LoteDTO[]> => {
    const response = await api.get<LoteDTO[]>(`/variantes/${varianteId}/lotes`);
    return response.data;
  },

  getById: async (id: number): Promise<LoteDTO> => {
    const response = await api.get<LoteDTO>(`/lotes/${id}`);
    return response.data;
  },

  create: async (varianteId: number, data: LoteDTO): Promise<LoteDTO> => {
    const response = await api.post<LoteDTO>(`/variantes/${varianteId}/lotes`, data);
    return response.data;
  },

  update: async (id: number, data: LoteDTO): Promise<LoteDTO> => {
    const response = await api.put<LoteDTO>(`/lotes/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/lotes/${id}`);
  },
};
