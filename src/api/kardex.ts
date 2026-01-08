import api from './axios';

export interface KardexMovimientoDTO {
  id?: number;
  almacenId?: number;
  almacenNombre?: string;
  varianteId?: number;
  varianteNombre?: string;
  loteId?: number;
  codigoLote?: string;
  fecha?: string;
  tipo?: 'entrada' | 'salida' | 'ajuste';
  cantidad?: number;
  costoUnitario?: number;
  costoTotal?: number;
  saldoCantidad?: number;
  saldoCostoUnitario?: number;
  saldoCostoTotal?: number;
  referencia?: string;
}

export const kardexApi = {
  getKardex: async (varianteId: number, almacenId: number, loteId?: number): Promise<KardexMovimientoDTO[]> => {
    const params = new URLSearchParams();
    params.append('varianteId', varianteId.toString());
    params.append('almacenId', almacenId.toString());
    if (loteId) {
      params.append('loteId', loteId.toString());
    }
    const response = await api.get<KardexMovimientoDTO[]>(`/kardex?${params.toString()}`);
    return response.data;
  },

  getMovimientos: async (desde: string, hasta: string): Promise<KardexMovimientoDTO[]> => {
    const response = await api.get<KardexMovimientoDTO[]>('/reportes/movimientos', {
      params: { desde, hasta },
    });
    return response.data;
  },
};
