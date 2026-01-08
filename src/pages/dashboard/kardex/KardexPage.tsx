import { useState, useEffect } from 'react';
import type { FC } from 'react';
import {
  BookOpen,
  Search,
  Loader2,
  AlertCircle,
  X,
  ArrowUpCircle,
  ArrowDownCircle,
  RefreshCw,
  Filter,
} from 'lucide-react';
import { kardexApi } from '../../../api/kardex';
import type { KardexMovimientoDTO } from '../../../api/kardex';
import { almacenesApi } from '../../../api/almacenes';
import type { AlmacenDTO } from '../../../api/almacenes';
import { productosApi } from '../../../api/productos';
import type { ProductoDTO } from '../../../api/productos';
import { variantesApi } from '../../../api/variantes';
import type { VarianteDTO } from '../../../api/variantes';
import './KardexPage.css';

const KardexPage: FC = () => {
  const [movimientos, setMovimientos] = useState<KardexMovimientoDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  // Catalog data
  const [almacenes, setAlmacenes] = useState<AlmacenDTO[]>([]);
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [variantes, setVariantes] = useState<VarianteDTO[]>([]);

  // Filters
  const [selectedProductoId, setSelectedProductoId] = useState<number | ''>('');
  const [selectedVarianteId, setSelectedVarianteId] = useState<number | ''>('');
  const [selectedAlmacenId, setSelectedAlmacenId] = useState<number | ''>('');

  useEffect(() => {
    loadCatalogData();
  }, []);

  useEffect(() => {
    if (selectedProductoId) {
      loadVariantes(selectedProductoId as number);
    } else {
      setVariantes([]);
      setSelectedVarianteId('');
    }
  }, [selectedProductoId]);

  useEffect(() => {
    if (selectedVarianteId && selectedAlmacenId) {
      loadKardex();
    } else {
      setMovimientos([]);
    }
  }, [selectedVarianteId, selectedAlmacenId]);

  const loadCatalogData = async () => {
    try {
      setLoadingData(true);
      const [almacenesData, productosData] = await Promise.all([
        almacenesApi.getAll(),
        productosApi.getAll(),
      ]);
      setAlmacenes(almacenesData.filter(a => a.estado === 'activo'));
      setProductos(productosData.filter(p => p.estado === 'activo'));
    } catch (err) {
      setError('Error al cargar datos');
      console.error(err);
    } finally {
      setLoadingData(false);
    }
  };

  const loadVariantes = async (productoId: number) => {
    try {
      const data = await variantesApi.getByProducto(productoId);
      setVariantes(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadKardex = async () => {
    if (!selectedVarianteId || !selectedAlmacenId) return;

    try {
      setLoading(true);
      const data = await kardexApi.getKardex(
        selectedVarianteId as number,
        selectedAlmacenId as number
      );
      setMovimientos(data);
      setError('');
    } catch (err) {
      setError('Error al cargar kardex');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value?: number): string => {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(value);
  };

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTipoIcon = (tipo?: string) => {
    switch (tipo) {
      case 'entrada':
        return <ArrowUpCircle size={16} className="tipo-entrada" />;
      case 'salida':
        return <ArrowDownCircle size={16} className="tipo-salida" />;
      case 'ajuste':
        return <RefreshCw size={16} className="tipo-ajuste" />;
      default:
        return null;
    }
  };

  const getTipoLabel = (tipo?: string) => {
    switch (tipo) {
      case 'entrada':
        return 'Entrada';
      case 'salida':
        return 'Salida';
      case 'ajuste':
        return 'Ajuste';
      default:
        return '-';
    }
  };

  if (loadingData) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando datos...</p>
      </div>
    );
  }

  return (
    <div className="kardex-page">
      <div className="page-header">
        <div className="page-title">
          <BookOpen size={28} />
          <div>
            <h1>Kardex</h1>
            <p>Movimientos valorizados por variante</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          {error}
          <button className="alert-close" onClick={() => setError('')}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-header">
          <Filter size={18} />
          <h3>Seleccionar Producto</h3>
        </div>
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Producto</label>
            <select
              className="form-input"
              value={selectedProductoId}
              onChange={(e) => setSelectedProductoId(e.target.value ? parseInt(e.target.value) : '')}
            >
              <option value="">Seleccionar producto</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.codigo} - {p.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Variante</label>
            <select
              className="form-input"
              value={selectedVarianteId}
              onChange={(e) => setSelectedVarianteId(e.target.value ? parseInt(e.target.value) : '')}
              disabled={!selectedProductoId}
            >
              <option value="">Seleccionar variante</option>
              {variantes.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre} {v.sku ? `(${v.sku})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Almacén</label>
            <select
              className="form-input"
              value={selectedAlmacenId}
              onChange={(e) => setSelectedAlmacenId(e.target.value ? parseInt(e.target.value) : '')}
            >
              <option value="">Seleccionar almacén</option>
              {almacenes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Kardex Table */}
      {!selectedVarianteId || !selectedAlmacenId ? (
        <div className="empty-state">
          <Search size={48} />
          <h3>Selecciona producto, variante y almacén</h3>
          <p>Para ver los movimientos del kardex</p>
        </div>
      ) : loading ? (
        <div className="page-loading">
          <Loader2 size={40} className="animate-spin" />
          <p>Cargando kardex...</p>
        </div>
      ) : movimientos.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={48} />
          <h3>Sin movimientos</h3>
          <p>No hay movimientos registrados para esta combinación</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Lote</th>
                <th>Referencia</th>
                <th className="text-right">Cantidad</th>
                <th className="text-right">Costo Unit.</th>
                <th className="text-right">Costo Total</th>
                <th className="text-right">Saldo Cant.</th>
                <th className="text-right">Saldo C.U.</th>
                <th className="text-right">Saldo Total</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((mov) => (
                <tr key={mov.id}>
                  <td>{formatDate(mov.fecha)}</td>
                  <td>
                    <div className={`tipo-badge tipo-${mov.tipo}`}>
                      {getTipoIcon(mov.tipo)}
                      {getTipoLabel(mov.tipo)}
                    </div>
                  </td>
                  <td>
                    {mov.codigoLote ? (
                      <span className="lote-badge">{mov.codigoLote}</span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>
                    <span className="referencia">{mov.referencia || '-'}</span>
                  </td>
                  <td className="text-right">
                    <span className={mov.tipo === 'salida' ? 'text-red' : mov.tipo === 'entrada' ? 'text-green' : ''}>
                      {mov.tipo === 'salida' ? '-' : '+'}{mov.cantidad}
                    </span>
                  </td>
                  <td className="text-right">{formatCurrency(mov.costoUnitario)}</td>
                  <td className="text-right">{formatCurrency(mov.costoTotal)}</td>
                  <td className="text-right saldo-value">{mov.saldoCantidad}</td>
                  <td className="text-right">{formatCurrency(mov.saldoCostoUnitario)}</td>
                  <td className="text-right saldo-total">{formatCurrency(mov.saldoCostoTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default KardexPage;
