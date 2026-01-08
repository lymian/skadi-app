import api from './axios';

export interface VarianteDTO {
  id?: number;
  productoId?: number;
  nombre: string;
  sku?: string;
  precioCompra?: number;
  precioVenta?: number;
}

export const variantesApi = {
  getByProducto: async (productoId: number): Promise<VarianteDTO[]> => {
    const response = await api.get<VarianteDTO[]>(`/productos/${productoId}/variantes`);
    return response.data;
  },

  getById: async (id: number): Promise<VarianteDTO> => {
    const response = await api.get<VarianteDTO>(`/variantes/${id}`);
    return response.data;
  },

  create: async (productoId: number, data: VarianteDTO): Promise<VarianteDTO> => {
    const response = await api.post<VarianteDTO>(`/productos/${productoId}/variantes`, data);
    return response.data;
  },

  update: async (id: number, data: VarianteDTO): Promise<VarianteDTO> => {
    const response = await api.put<VarianteDTO>(`/variantes/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/variantes/${id}`);
  },
};
