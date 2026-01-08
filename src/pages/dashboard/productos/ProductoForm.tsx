import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Package } from 'lucide-react';
import { productosApi } from '../../../api/productos';
import type { CreateProductoRequest } from '../../../api/productos';
import './ProductoForm.css';

const ProductoForm: FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<CreateProductoRequest>({
    codigo: '',
    nombre: '',
    categoria: '',
    descripcion: '',
    unidadBase: 'unidad',
    estado: 'activo',
    requiereLote: false,
  });

  useEffect(() => {
    if (isEditing && id) {
      fetchProducto(parseInt(id));
    }
  }, [id, isEditing]);

  const fetchProducto = async (productoId: number) => {
    try {
      setLoading(true);
      const producto = await productosApi.getById(productoId);
      setFormData({
        codigo: producto.codigo,
        nombre: producto.nombre,
        categoria: producto.categoria,
        descripcion: producto.descripcion || '',
        unidadBase: producto.unidadBase,
        estado: producto.estado,
        requiereLote: producto.requiereLote || false,
      });
    } catch (err) {
      setError('Error al cargar el producto');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.codigo.trim()) {
      setError('El código es requerido');
      return;
    }

    if (!formData.nombre.trim()) {
      setError('El nombre es requerido');
      return;
    }

    if (!formData.categoria.trim()) {
      setError('La categoría es requerida');
      return;
    }

    setSaving(true);
    try {
      if (isEditing && id) {
        await productosApi.update(parseInt(id), formData);
      } else {
        await productosApi.create(formData);
      }
      navigate('/dashboard/productos');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Error al guardar el producto');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando producto...</p>
      </div>
    );
  }

  return (
    <div className="producto-form-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/productos')}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <div className="form-container">
        <div className="form-header">
          <Package size={24} />
          <h1>{isEditing ? 'Editar Producto' : 'Nuevo Producto'}</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="codigo">
                Código *
              </label>
              <input
                type="text"
                id="codigo"
                className="form-input"
                placeholder="Ej: PROD-001"
                value={formData.codigo}
                onChange={(e) =>
                  setFormData({ ...formData, codigo: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="categoria">
                Categoría *
              </label>
              <input
                type="text"
                id="categoria"
                className="form-input"
                placeholder="Ej: Electrónicos"
                value={formData.categoria}
                onChange={(e) =>
                  setFormData({ ...formData, categoria: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="nombre">
              Nombre del Producto *
            </label>
            <input
              type="text"
              id="nombre"
              className="form-input"
              placeholder="Ej: Laptop HP Pavilion"
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="descripcion">
              Descripción
            </label>
            <textarea
              id="descripcion"
              className="form-input form-textarea"
              placeholder="Descripción detallada del producto"
              rows={3}
              value={formData.descripcion}
              onChange={(e) =>
                setFormData({ ...formData, descripcion: e.target.value })
              }
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="unidadBase">
                Unidad Base *
              </label>
              <select
                id="unidadBase"
                className="form-input"
                value={formData.unidadBase}
                onChange={(e) =>
                  setFormData({ ...formData, unidadBase: e.target.value })
                }
              >
                <option value="unidad">Unidad</option>
                <option value="kg">Kilogramo</option>
                <option value="lt">Litro</option>
                <option value="mt">Metro</option>
                <option value="caja">Caja</option>
                <option value="paquete">Paquete</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Estado</label>
              <div className="toggle-group">
                <button
                  type="button"
                  className={`toggle-btn ${formData.estado === 'activo' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, estado: 'activo' })}
                >
                  Activo
                </button>
                <button
                  type="button"
                  className={`toggle-btn ${formData.estado === 'inactivo' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, estado: 'inactivo' })}
                >
                  Inactivo
                </button>
              </div>
            </div>
          </div>

          <div className="form-group">
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="requiereLote"
                checked={formData.requiereLote || false}
                onChange={(e) =>
                  setFormData({ ...formData, requiereLote: e.target.checked })
                }
              />
              <label htmlFor="requiereLote" className="checkbox-label">
                <strong>Requiere Control de Lote</strong>
                <span className="checkbox-hint">
                  Productos perecederos, medicamentos o con fecha de vencimiento
                </span>
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/dashboard/productos')}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save size={18} />
                  {isEditing ? 'Guardar Cambios' : 'Crear Producto'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductoForm;
