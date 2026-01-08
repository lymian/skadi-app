import api from './axios';

export interface StockDTO {
  almacenId: number;
  almacenNombre: string;
  varianteId: number;
  varianteNombre: string;
  productoNombre: string;
  sku?: string;
  loteId?: number;
  codigoLote?: string;
  stock: number;
  costoPromedio: number;
  valorTotal: number;
}

export interface KardexMovimientoDTO {
  id: number;
  almacenId: number;
  almacenNombre: string;
  varianteId: number;
  varianteNombre: string;
  loteId?: number;
  codigoLote?: string;
  fecha: string;
  tipo: 'entrada' | 'salida' | 'ajuste';
  cantidad: number;
  costoUnitario: number;
  costoTotal: number;
  saldoCantidad: number;
  saldoCostoUnitario: number;
  saldoCostoTotal: number;
  referencia: string;
}

export const stockApi = {
  getAll: async (almacenId?: number, varianteId?: number): Promise<StockDTO[]> => {
    const params = new URLSearchParams();
    if (almacenId) params.append('almacenId', almacenId.toString());
    if (varianteId) params.append('varianteId', varianteId.toString());
    
    const response = await api.get<StockDTO[]>(`/stock?${params.toString()}`);
    return response.data;
  },
};

export const kardexApi = {
  getKardex: async (varianteId: number, almacenId: number, loteId?: number): Promise<KardexMovimientoDTO[]> => {
    const params = new URLSearchParams();
    params.append('varianteId', varianteId.toString());
    params.append('almacenId', almacenId.toString());
    if (loteId) params.append('loteId', loteId.toString());
    
    const response = await api.get<KardexMovimientoDTO[]>(`/kardex?${params.toString()}`);
    return response.data;
  },
};
