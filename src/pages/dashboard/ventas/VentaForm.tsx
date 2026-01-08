import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Loader2,
  TrendingUp,
  Plus,
  Trash2,
  Package,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { ventasApi } from '../../../api/movimientos';
import type { VentaDTO, VentaDetalleDTO } from '../../../api/movimientos';
import { almacenesApi } from '../../../api/almacenes';
import type { AlmacenDTO } from '../../../api/almacenes';
import { productosApi } from '../../../api/productos';
import type { ProductoDTO } from '../../../api/productos';
import { variantesApi } from '../../../api/variantes';
import type { VarianteDTO } from '../../../api/variantes';
import './VentaForm.css';

interface DetalleItem extends VentaDetalleDTO {
  tempId: string;
  varianteNombre?: string;
  requiereLote?: boolean;
}

const VentaForm: FC = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loadingData, setLoadingData] = useState(true);

  // Catalog data
  const [almacenes, setAlmacenes] = useState<AlmacenDTO[]>([]);
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [variantes, setVariantes] = useState<VarianteDTO[]>([]);
  const [selectedProductoId, setSelectedProductoId] = useState<number | ''>('');

  // Form data
  const [formData, setFormData] = useState({
    cliente: '',
    numeroDocumento: '',
    almacenId: '' as number | '',
  });

  const [detalles, setDetalles] = useState<DetalleItem[]>([]);

  useEffect(() => {
    loadCatalogData();
  }, []);

  useEffect(() => {
    if (selectedProductoId) {
      loadVariantes(selectedProductoId as number);
    } else {
      setVariantes([]);
    }
  }, [selectedProductoId]);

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

  const addDetalle = (varianteId: number) => {
    const variante = variantes.find(v => v.id === varianteId);
    const producto = productos.find(p => p.id === selectedProductoId);
    if (!variante || !producto) return;

    // Check if already added
    if (detalles.some(d => d.varianteId === varianteId)) {
      setError('Esta variante ya fue agregada');
      return;
    }

    const newDetalle: DetalleItem = {
      tempId: `temp-${Date.now()}`,
      varianteId,
      varianteNombre: variante.nombre,
      requiereLote: producto.requiereLote,
      cantidad: 1,
      precioUnitario: variante.precioVenta || 0,
    };

    setDetalles([...detalles, newDetalle]);
    setError('');
  };

  const updateDetalle = (tempId: string, field: keyof DetalleItem, value: unknown) => {
    setDetalles(detalles.map(d => 
      d.tempId === tempId ? { ...d, [field]: value } : d
    ));
  };

  const removeDetalle = (tempId: string) => {
    setDetalles(detalles.filter(d => d.tempId !== tempId));
  };

  const calculateTotal = (): number => {
    return detalles.reduce((sum, d) => sum + (d.cantidad * d.precioUnitario), 0);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.almacenId) {
      setError('Selecciona un almacén');
      return;
    }

    if (detalles.length === 0) {
      setError('Agrega al menos un producto');
      return;
    }

    // Validate all details
    for (const d of detalles) {
      if (d.cantidad <= 0) {
        setError('La cantidad debe ser mayor a 0');
        return;
      }
      if (d.precioUnitario <= 0) {
        setError('El precio unitario debe ser mayor a 0');
        return;
      }
    }

    setSaving(true);
    try {
      const ventaData: VentaDTO = {
        cliente: formData.cliente || undefined,
        numeroDocumento: formData.numeroDocumento || undefined,
        almacenId: formData.almacenId as number,
        detalles: detalles.map(d => ({
          varianteId: d.varianteId,
          cantidad: d.cantidad,
          precioUnitario: d.precioUnitario,
        })),
      };

      await ventasApi.create(ventaData);
      navigate('/dashboard/ventas');
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: { message?: string } } };
      
      if (error.response?.status === 400) {
        setError(error.response?.data?.message || 'Stock insuficiente para completar la venta');
      } else {
        setError(error.response?.data?.message || 'Error al registrar la venta');
      }
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(value);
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
    <div className="venta-form-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/ventas')}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-layout">
          {/* Left Column - Header Info */}
          <div className="form-section">
            <div className="section-header">
              <TrendingUp size={20} />
              <h2>Nueva Venta</h2>
            </div>

            {error && (
              <div className="alert alert-error">
                <AlertTriangle size={16} />
                {error}
              </div>
            )}

            <div className="info-box">
              <AlertTriangle size={16} />
              <span>El sistema usa <strong>FIFO</strong> automático: se descuenta del lote más antiguo primero.</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="almacenId">
                Almacén Origen *
              </label>
              <select
                id="almacenId"
                className="form-input"
                value={formData.almacenId}
                onChange={(e) =>
                  setFormData({ ...formData, almacenId: e.target.value ? parseInt(e.target.value) : '' })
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

            <div className="form-group">
              <label className="form-label" htmlFor="cliente">
                Cliente
              </label>
              <input
                type="text"
                id="cliente"
                className="form-input"
                placeholder="Nombre del cliente"
                value={formData.cliente}
                onChange={(e) =>
                  setFormData({ ...formData, cliente: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="numeroDocumento">
                Número de Documento
              </label>
              <input
                type="text"
                id="numeroDocumento"
                className="form-input"
                placeholder="Ej: BOL-001-0005678"
                value={formData.numeroDocumento}
                onChange={(e) =>
                  setFormData({ ...formData, numeroDocumento: e.target.value })
                }
              />
            </div>

            {/* Product Selector */}
            <div className="product-selector">
              <h3>Agregar Producto</h3>
              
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

              {selectedProductoId && variantes.length > 0 && (
                <div className="variantes-list">
                  {variantes.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      className="variante-btn"
                      onClick={() => addDetalle(v.id!)}
                      disabled={detalles.some(d => d.varianteId === v.id)}
                    >
                      <Package size={16} />
                      <span>{v.nombre}</span>
                      {v.sku && <code>{v.sku}</code>}
                      <Plus size={16} />
                    </button>
                  ))}
                </div>
              )}

              {selectedProductoId && variantes.length === 0 && (
                <p className="no-variantes">Este producto no tiene variantes</p>
              )}
            </div>
          </div>

          {/* Right Column - Details Table */}
          <div className="form-section details-section">
            <div className="section-header">
              <h2>Detalle de Venta</h2>
              <span className="items-count">{detalles.length} ítems</span>
            </div>

            {detalles.length === 0 ? (
              <div className="empty-details">
                <Package size={32} />
                <p>Agrega productos usando el selector</p>
              </div>
            ) : (
              <div className="details-table">
                <div className="details-header">
                  <span>Producto</span>
                  <span>Cantidad</span>
                  <span>Precio Unit.</span>
                  <span>Subtotal</span>
                  <span>Acciones</span>
                </div>
                {detalles.map((detalle) => (
                  <div key={detalle.tempId} className="details-row">
                    <span className="product-name">
                      {detalle.varianteNombre}
                      {detalle.requiereLote && (
                        <span className="lote-indicator" title="Producto con control de lotes (FIFO)">
                          <Layers size={12} />
                        </span>
                      )}
                    </span>
                    <input
                      type="number"
                      className="form-input input-sm"
                      min="1"
                      value={detalle.cantidad}
                      onFocus={(e) => e.target.select()}
                      onInput={(e) => {
                        const value = parseInt((e.target as HTMLInputElement).value) || 0;
                        updateDetalle(detalle.tempId, 'cantidad', value);
                      }}
                      onChange={(e) =>
                        updateDetalle(detalle.tempId, 'cantidad', parseInt(e.target.value) || 0)
                      }
                    />
                    <input
                      type="number"
                      className="form-input input-sm"
                      min="0"
                      step="0.01"
                      value={detalle.precioUnitario}
                      onFocus={(e) => e.target.select()}
                      onInput={(e) => {
                        const value = parseFloat((e.target as HTMLInputElement).value) || 0;
                        updateDetalle(detalle.tempId, 'precioUnitario', value);
                      }}
                      onChange={(e) =>
                        updateDetalle(detalle.tempId, 'precioUnitario', parseFloat(e.target.value) || 0)
                      }
                    />
                    <span className="subtotal">
                      {formatCurrency(detalle.cantidad * detalle.precioUnitario)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-icon btn-ghost btn-danger-text"
                      onClick={() => removeDetalle(detalle.tempId)}
                      title="Eliminar producto"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="total-section">
              <span>Total</span>
              <span className="total-value">{formatCurrency(calculateTotal())}</span>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate('/dashboard/ventas')}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving || detalles.length === 0}
          >
            {saving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Registrando...
              </>
            ) : (
              <>
                <Save size={18} />
                Registrar Venta
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VentaForm;
