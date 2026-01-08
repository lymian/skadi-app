import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Loader2,
  ShoppingCart,
  Plus,
  Trash2,
  Package,
  AlertTriangle,
} from 'lucide-react';
import { comprasApi } from '../../../api/movimientos';
import type { CompraDTO, CompraDetalleDTO } from '../../../api/movimientos';
import { almacenesApi } from '../../../api/almacenes';
import type { AlmacenDTO } from '../../../api/almacenes';
import { productosApi } from '../../../api/productos';
import type { ProductoDTO } from '../../../api/productos';
import { variantesApi } from '../../../api/variantes';
import type { VarianteDTO } from '../../../api/variantes';
import './CompraForm.css';

interface DetalleItem extends CompraDetalleDTO {
  tempId: string;
  varianteNombre?: string;
  requiereLote?: boolean;
  productoNombre?: string;
}

const CompraForm: FC = () => {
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
    proveedor: '',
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
      productoNombre: producto.nombre,
      requiereLote: producto.requiereLote,
      cantidad: 1,
      costoUnitario: variante.precioCompra || 0,
      codigoLoteNuevo: '',
      fechaVencimientoLote: '',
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
    return detalles.reduce((sum, d) => sum + (d.cantidad * d.costoUnitario), 0);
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
      if (d.costoUnitario <= 0) {
        setError('El costo unitario debe ser mayor a 0');
        return;
      }
      // Validate lote for products that require it
      if (d.requiereLote && !d.codigoLoteNuevo?.trim()) {
        setError(`El producto "${d.productoNombre}" requiere especificar lote`);
        return;
      }
      // Validate expiration date for products with new lot that require it
      if (d.requiereLote && d.codigoLoteNuevo?.trim() && !d.fechaVencimientoLote) {
        setError(`El producto "${d.productoNombre}" requiere fecha de vencimiento para el lote`);
        return;
      }
    }

    setSaving(true);
    try {
      const compraData: CompraDTO = {
        proveedor: formData.proveedor || undefined,
        numeroDocumento: formData.numeroDocumento || undefined,
        almacenId: formData.almacenId as number,
        detalles: detalles.map(d => ({
          varianteId: d.varianteId,
          cantidad: d.cantidad,
          costoUnitario: d.costoUnitario,
          codigoLoteNuevo: d.codigoLoteNuevo || undefined,
          fechaVencimientoLote: d.fechaVencimientoLote || undefined,
        })),
      };

      await comprasApi.create(compraData);
      navigate('/dashboard/compras');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Error al registrar la compra');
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
    <div className="compra-form-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/compras')}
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
              <ShoppingCart size={20} />
              <h2>Nueva Compra</h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="almacenId">
                Almacén Destino *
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
              <label className="form-label" htmlFor="proveedor">
                Proveedor
              </label>
              <input
                type="text"
                id="proveedor"
                className="form-input"
                placeholder="Nombre del proveedor"
                value={formData.proveedor}
                onChange={(e) =>
                  setFormData({ ...formData, proveedor: e.target.value })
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
                placeholder="Ej: FAC-001-0001234"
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
              <h2>Detalle de Compra</h2>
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
                  <span>Costo Unit.</span>
                  <span>Lote</span>
                  <span>F. Vencimiento</span>
                  <span>Subtotal</span>
                  <span>Acciones</span>
                </div>
                {detalles.map((detalle) => (
                  <div key={detalle.tempId} className="details-row">
                    <span className="product-name">{detalle.varianteNombre}</span>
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
                      value={detalle.costoUnitario}
                      onFocus={(e) => e.target.select()}
                      onInput={(e) => {
                        const value = parseFloat((e.target as HTMLInputElement).value) || 0;
                        updateDetalle(detalle.tempId, 'costoUnitario', value);
                      }}
                      onChange={(e) =>
                        updateDetalle(detalle.tempId, 'costoUnitario', parseFloat(e.target.value) || 0)
                      }
                    />
                    <input
                      type="text"
                      className={`form-input input-sm ${detalle.requiereLote ? 'input-required' : ''}`}
                      placeholder={detalle.requiereLote ? 'Requerido' : 'Opcional'}
                      value={detalle.codigoLoteNuevo || ''}
                      onChange={(e) =>
                        updateDetalle(detalle.tempId, 'codigoLoteNuevo', e.target.value)
                      }
                    />
                    <div className="date-cell">
                      <input
                        type="date"
                        className={`form-input input-sm ${detalle.requiereLote && detalle.codigoLoteNuevo ? 'input-required' : ''}`}
                        value={detalle.fechaVencimientoLote || ''}
                        onChange={(e) =>
                          updateDetalle(detalle.tempId, 'fechaVencimientoLote', e.target.value)
                        }
                        title={detalle.requiereLote ? 'Fecha de vencimiento requerida' : 'Fecha de vencimiento (opcional)'}
                      />
                      {detalle.requiereLote && detalle.codigoLoteNuevo && !detalle.fechaVencimientoLote && (
                        <span className="lote-required-icon" title="Fecha de vencimiento requerida">
                          <AlertTriangle size={14} />
                        </span>
                      )}
                    </div>
                    <span className="subtotal">
                      {formatCurrency(detalle.cantidad * detalle.costoUnitario)}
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
            onClick={() => navigate('/dashboard/compras')}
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
                Registrar Compra
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompraForm;
