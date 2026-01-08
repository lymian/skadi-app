import api from './axios';

export interface ProductoDTO {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  descripcion?: string;
  unidadBase: string;
  estado: 'activo' | 'inactivo';
  requiereLote: boolean;
}

export interface CreateProductoRequest {
  codigo: string;
  nombre: string;
  categoria: string;
  descripcion?: string;
  unidadBase: string;
  estado?: 'activo' | 'inactivo';
  requiereLote?: boolean;
}

export interface UpdateProductoRequest {
  codigo?: string;
  nombre?: string;
  categoria?: string;
  descripcion?: string;
  unidadBase?: string;
  estado?: 'activo' | 'inactivo';
  requiereLote?: boolean;
}

export const productosApi = {
  getAll: async (): Promise<ProductoDTO[]> => {
    const response = await api.get<ProductoDTO[]>('/productos');
    return response.data;
  },

  getById: async (id: number): Promise<ProductoDTO> => {
    const response = await api.get<ProductoDTO>(`/productos/${id}`);
    return response.data;
  },

  create: async (data: CreateProductoRequest): Promise<ProductoDTO> => {
    const response = await api.post<ProductoDTO>('/productos', data);
    return response.data;
  },

  update: async (id: number, data: UpdateProductoRequest): Promise<ProductoDTO> => {
    const response = await api.put<ProductoDTO>(`/productos/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/productos/${id}`);
  },
};
