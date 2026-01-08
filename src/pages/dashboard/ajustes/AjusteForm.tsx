import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Loader2,
  Settings2,
  AlertTriangle,
  Package,
  Info,
} from 'lucide-react';
import { ajustesApi } from '../../../api/movimientos';
import type { AjusteDTO } from '../../../api/movimientos';
import { almacenesApi } from '../../../api/almacenes';
import type { AlmacenDTO } from '../../../api/almacenes';
import { productosApi } from '../../../api/productos';
import type { ProductoDTO } from '../../../api/productos';
import { variantesApi } from '../../../api/variantes';
import type { VarianteDTO } from '../../../api/variantes';
import { stockApi } from '../../../api/stock';
import type { StockDTO } from '../../../api/stock';
import './AjusteForm.css';

const AjusteForm: FC = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadingData, setLoadingData] = useState(true);
  const [loadingStock, setLoadingStock] = useState(false);

  // Catalog data
  const [almacenes, setAlmacenes] = useState<AlmacenDTO[]>([]);
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [variantes, setVariantes] = useState<VarianteDTO[]>([]);
  const [currentStock, setCurrentStock] = useState<StockDTO | null>(null);

  // Form selections
  const [selectedProductoId, setSelectedProductoId] = useState<number | ''>('');
  const [selectedVarianteId, setSelectedVarianteId] = useState<number | ''>('');

  // Form data
  const [formData, setFormData] = useState<AjusteDTO>({
    almacenId: 0,
    varianteId: 0,
    nuevoStock: 0,
    motivo: '',
  });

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
    if (formData.almacenId && selectedVarianteId) {
      setFormData(prev => ({ ...prev, varianteId: selectedVarianteId as number }));
      loadCurrentStock();
    } else {
      setCurrentStock(null);
    }
  }, [formData.almacenId, selectedVarianteId]);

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

  const loadCurrentStock = async () => {
    if (!formData.almacenId || !selectedVarianteId) return;

    try {
      setLoadingStock(true);
      const data = await stockApi.getAll(formData.almacenId, selectedVarianteId as number);
      const stockItem = data.find((s: StockDTO) => s.varianteId === selectedVarianteId && s.almacenId === formData.almacenId);
      setCurrentStock(stockItem || null);
      if (stockItem) {
        setFormData(prev => ({ ...prev, nuevoStock: stockItem.stock || 0 }));
      }
    } catch (err) {
      console.error(err);
      setCurrentStock(null);
    } finally {
      setLoadingStock(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.almacenId) {
      setError('Selecciona un almacén');
      return;
    }

    if (!formData.varianteId) {
      setError('Selecciona un producto y variante');
      return;
    }

    if (formData.nuevoStock < 0) {
      setError('El stock no puede ser negativo');
      return;
    }

    if (!formData.motivo.trim()) {
      setError('El motivo es requerido');
      return;
    }

    setSaving(true);
    try {
      await ajustesApi.create(formData);
      navigate('/dashboard/ajustes');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Error al registrar el ajuste');
    } finally {
      setSaving(false);
    }
  };

  const getDiferencia = (): number | null => {
    if (!currentStock) return null;
    return formData.nuevoStock - (currentStock.stock || 0);
  };

  if (loadingData) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando datos...</p>
      </div>
    );
  }

  const diferencia = getDiferencia();

  return (
    <div className="ajuste-form-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/ajustes')}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <div className="form-container">
        <div className="form-header">
          <Settings2 size={24} />
          <h1>Nuevo Ajuste de Inventario</h1>
        </div>

        <div className="info-box">
          <Info size={18} />
          <p>
            Los ajustes permiten corregir diferencias entre el stock del sistema y el inventario físico real.
            Se registrará un movimiento kardex de tipo "ajuste".
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <h3>Ubicación</h3>
            
            <div className="form-group">
              <label className="form-label" htmlFor="almacenId">
                Almacén *
              </label>
              <select
                id="almacenId"
                className="form-input"
                value={formData.almacenId || ''}
                onChange={(e) =>
                  setFormData({ ...formData, almacenId: e.target.value ? parseInt(e.target.value) : 0 })
                }
                required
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

          <div className="form-section">
            <h3>Producto</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Producto *</label>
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
                <label className="form-label">Variante *</label>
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

          {/* Stock Info Card */}
          {selectedVarianteId && formData.almacenId > 0 && (
            <div className="stock-info-card">
              <div className="stock-info-header">
                <Package size={18} />
                <span>Estado del Stock</span>
              </div>
              
              {loadingStock ? (
                <div className="stock-loading">
                  <Loader2 size={20} className="animate-spin" />
                  <span>Cargando stock...</span>
                </div>
              ) : (
                <div className="stock-info-content">
                  <div className="stock-item">
                    <span className="stock-label">Stock Actual</span>
                    <span className="stock-value current">{currentStock?.stock ?? 0}</span>
                  </div>
                  <div className="stock-item">
                    <span className="stock-label">Nuevo Stock</span>
                    <input
                      type="number"
                      className="form-input stock-input"
                      min="0"
                      value={formData.nuevoStock}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) =>
                        setFormData({ ...formData, nuevoStock: parseInt(e.target.value) || 0 })
                      }
                      required
                    />
                  </div>
                  <div className="stock-item">
                    <span className="stock-label">Diferencia</span>
                    {diferencia !== null ? (
                      <span className={`stock-value diferencia ${diferencia >= 0 ? 'positiva' : 'negativa'}`}>
                        {diferencia >= 0 ? '+' : ''}{diferencia}
                      </span>
                    ) : (
                      <span className="stock-value">-</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="form-section">
            <h3>Justificación</h3>
            
            <div className="form-group">
              <label className="form-label" htmlFor="motivo">
                Motivo del Ajuste *
              </label>
              <textarea
                id="motivo"
                className="form-input form-textarea"
                placeholder="Ej: Inventario físico - diferencia encontrada, Producto dañado, Merma, etc."
                rows={3}
                value={formData.motivo}
                onChange={(e) =>
                  setFormData({ ...formData, motivo: e.target.value })
                }
                required
              />
              <span className="form-hint">
                <AlertTriangle size={14} />
                El motivo se registrará en el historial de movimientos
              </span>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/dashboard/ajustes')}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || !formData.varianteId}
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Registrar Ajuste
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AjusteForm;
