import { useState, useEffect } from 'react';
import type { FC } from 'react';
import {
  Layers,
  Search,
  Loader2,
  AlertCircle,
  X,
  Calendar,
  Package,
  Filter,
} from 'lucide-react';
import { lotesApi } from '../../../api/lotes';
import type { LoteDTO } from '../../../api/lotes';
import { productosApi } from '../../../api/productos';
import type { ProductoDTO } from '../../../api/productos';
import { variantesApi } from '../../../api/variantes';
import type { VarianteDTO } from '../../../api/variantes';
import './LotesPage.css';

const LotesPage: FC = () => {
  const [lotes, setLotes] = useState<LoteDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  // Catalog data
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [variantes, setVariantes] = useState<VarianteDTO[]>([]);

  // Filters
  const [selectedProductoId, setSelectedProductoId] = useState<number | ''>('');
  const [selectedVarianteId, setSelectedVarianteId] = useState<number | ''>('');

  useEffect(() => {
    loadCatalogData();
  }, []);

  useEffect(() => {
    if (selectedProductoId) {
      loadVariantes(selectedProductoId as number);
    } else {
      setVariantes([]);
      setSelectedVarianteId('');
      setLotes([]);
    }
  }, [selectedProductoId]);

  useEffect(() => {
    if (selectedVarianteId) {
      loadLotes();
    } else {
      setLotes([]);
    }
  }, [selectedVarianteId]);

  const loadCatalogData = async () => {
    try {
      setLoadingData(true);
      const productosData = await productosApi.getAll();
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

  const loadLotes = async () => {
    if (!selectedVarianteId) return;

    try {
      setLoading(true);
      const data = await lotesApi.getByVariante(selectedVarianteId as number);
      setLotes(data);
      setError('');
    } catch (err) {
      setError('Error al cargar lotes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const isExpiringSoon = (dateStr?: string): boolean => {
    if (!dateStr) return false;
    const expirationDate = new Date(dateStr);
    const today = new Date();
    const daysUntilExpiration = Math.ceil((expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiration <= 30 && daysUntilExpiration > 0;
  };

  const isExpired = (dateStr?: string): boolean => {
    if (!dateStr) return false;
    const expirationDate = new Date(dateStr);
    return expirationDate < new Date();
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
    <div className="lotes-page">
      <div className="page-header">
        <div className="page-title">
          <Layers size={28} />
          <div>
            <h1>Lotes</h1>
            <p>Control de lotes y fechas de vencimiento</p>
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
          <h3>Filtrar por Producto</h3>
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
                  {p.requiereLote && ' 🏷️'}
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
        </div>
      </div>

      {/* Lotes List */}
      {!selectedVarianteId ? (
        <div className="empty-state">
          <Search size={48} />
          <h3>Selecciona producto y variante</h3>
          <p>Para ver los lotes registrados</p>
        </div>
      ) : loading ? (
        <div className="page-loading">
          <Loader2 size={40} className="animate-spin" />
          <p>Cargando lotes...</p>
        </div>
      ) : lotes.length === 0 ? (
        <div className="empty-state">
          <Layers size={48} />
          <h3>Sin lotes registrados</h3>
          <p>Los lotes se crean automáticamente al registrar compras</p>
        </div>
      ) : (
        <div className="lotes-grid">
          {lotes.map((lote) => (
            <div
              key={lote.id}
              className={`lote-card ${isExpired(lote.fechaVencimiento) ? 'lote-expired' : isExpiringSoon(lote.fechaVencimiento) ? 'lote-expiring' : ''}`}
            >
              <div className="lote-header">
                <Package size={18} />
                <code className="lote-code">{lote.codigoLote}</code>
              </div>
              {lote.fechaVencimiento && (
                <div className="lote-expiration">
                  <Calendar size={14} />
                  <span>Vence: {formatDate(lote.fechaVencimiento)}</span>
                  {isExpired(lote.fechaVencimiento) && (
                    <span className="badge badge-error">Vencido</span>
                  )}
                  {isExpiringSoon(lote.fechaVencimiento) && !isExpired(lote.fechaVencimiento) && (
                    <span className="badge badge-warning">Próximo a vencer</span>
                  )}
                </div>
              )}
              {!lote.fechaVencimiento && (
                <div className="lote-expiration">
                  <span className="text-muted">Sin fecha de vencimiento</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LotesPage;
