import api from './axios';
import type { StockDTO, KardexMovimientoDTO } from './stock';
import type { LoteDTO } from './lotes';

export interface ValorizacionResponse {
  totalStock: number;
  totalValor: number;
  detalles: StockDTO[];
}

export const reportesApi = {
  getValorizacion: async (): Promise<ValorizacionResponse> => {
    const response = await api.get('/reportes/valorizacion');
    return response.data;
  },

  getStockGeneral: async (): Promise<StockDTO[]> => {
    const response = await api.get<StockDTO[]>('/reportes/stock-general');
    return response.data;
  },

  getBajoStock: async (stockMinimo: number = 10): Promise<StockDTO[]> => {
    const response = await api.get<StockDTO[]>(`/reportes/bajo-stock?stockMinimo=${stockMinimo}`);
    return response.data;
  },

  getLotesPorVencer: async (dias: number = 30): Promise<LoteDTO[]> => {
    const response = await api.get<LoteDTO[]>(`/reportes/lotes-por-vencer?dias=${dias}`);
    return response.data;
  },

  getMovimientos: async (desde: string, hasta: string): Promise<KardexMovimientoDTO[]> => {
    const response = await api.get<KardexMovimientoDTO[]>(
      `/reportes/movimientos?desde=${desde}&hasta=${hasta}`
    );
    return response.data;
  },

  getKardexProducto: async (varianteId: number, almacenId: number): Promise<KardexMovimientoDTO[]> => {
    const response = await api.get<KardexMovimientoDTO[]>(
      `/reportes/kardex-producto?varianteId=${varianteId}&almacenId=${almacenId}`
    );
    return response.data;
  },
};
