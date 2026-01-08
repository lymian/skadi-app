import api from './axios';

// Compra DTOs
export interface CompraDetalleDTO {
  id?: number;
  varianteId: number;
  loteId?: number;
  codigoLoteNuevo?: string;
  fechaVencimientoLote?: string; // format: date (YYYY-MM-DD)
  cantidad: number;
  costoUnitario: number;
}

export interface CompraDTO {
  id?: number;
  proveedor?: string;
  fecha?: string;
  numeroDocumento?: string;
  almacenId: number;
  total?: number;
  detalles: CompraDetalleDTO[];
}

// Venta DTOs
export interface VentaDetalleDTO {
  id?: number;
  varianteId: number;
  loteId?: number;
  cantidad: number;
  precioUnitario: number;
}

export interface VentaDTO {
  id?: number;
  cliente?: string;
  fecha?: string;
  numeroDocumento?: string;
  almacenId: number;
  total?: number;
  detalles: VentaDetalleDTO[];
}

// Ajuste DTO
export interface AjusteDTO {
  id?: number;
  fecha?: string;
  almacenId: number;
  almacenNombre?: string;
  varianteId: number;
  varianteNombre?: string;
  loteId?: number;
  codigoLote?: string;
  stockAntes?: number;
  nuevoStock: number;
  motivo: string;
}

export const comprasApi = {
  getAll: async (): Promise<CompraDTO[]> => {
    const response = await api.get<CompraDTO[]>('/compras');
    return response.data;
  },

  getById: async (id: number): Promise<CompraDTO> => {
    const response = await api.get<CompraDTO>(`/compras/${id}`);
    return response.data;
  },

  create: async (data: CompraDTO): Promise<CompraDTO> => {
    const response = await api.post<CompraDTO>('/compras', data);
    return response.data;
  },
};

export const ventasApi = {
  getAll: async (): Promise<VentaDTO[]> => {
    const response = await api.get<VentaDTO[]>('/ventas');
    return response.data;
  },

  getById: async (id: number): Promise<VentaDTO> => {
    const response = await api.get<VentaDTO>(`/ventas/${id}`);
    return response.data;
  },

  create: async (data: VentaDTO): Promise<VentaDTO> => {
    const response = await api.post<VentaDTO>('/ventas', data);
    return response.data;
  },
};

export const ajustesApi = {
  getAll: async (): Promise<AjusteDTO[]> => {
    const response = await api.get<AjusteDTO[]>('/ajustes');
    return response.data;
  },

  create: async (data: AjusteDTO): Promise<AjusteDTO> => {
    const response = await api.post<AjusteDTO>('/ajustes', data);
    return response.data;
  },
};
