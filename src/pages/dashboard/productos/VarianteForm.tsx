import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Layers } from 'lucide-react';
import { variantesApi } from '../../../api/variantes';
import type { VarianteDTO } from '../../../api/variantes';
import './ProductoForm.css';

const VarianteForm: FC = () => {
  const navigate = useNavigate();
  const { id, varianteId } = useParams<{ id: string; varianteId: string }>();
  const productoId = parseInt(id || '0');
  const isEditing = Boolean(varianteId);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<VarianteDTO>({
    nombre: '',
    sku: '',
    precioCompra: 0,
    precioVenta: 0,
  });

  useEffect(() => {
    if (isEditing && varianteId) {
      fetchVariante(parseInt(varianteId));
    }
  }, [varianteId, isEditing]);

  const fetchVariante = async (id: number) => {
    try {
      setLoading(true);
      const variante = await variantesApi.getById(id);
      setFormData({
        nombre: variante.nombre,
        sku: variante.sku || '',
        precioCompra: variante.precioCompra || 0,
        precioVenta: variante.precioVenta || 0,
      });
    } catch (err) {
      setError('Error al cargar la variante');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.nombre.trim()) {
      setError('El nombre es requerido');
      return;
    }

    setSaving(true);
    try {
      if (isEditing && varianteId) {
        await variantesApi.update(parseInt(varianteId), formData);
      } else {
        await variantesApi.create(productoId, formData);
      }
      navigate(`/dashboard/productos/${productoId}/variantes`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Error al guardar la variante');
    } finally {
      setSaving(false);
    }
  };

  const goBack = () => navigate(`/dashboard/productos/${productoId}/variantes`);

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando variante...</p>
      </div>
    );
  }

  return (
    <div className="producto-form-page">
      <div className="page-header">
        <button className="btn btn-ghost" onClick={goBack}>
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <div className="form-container">
        <div className="form-header">
          <Layers size={24} />
          <h1>{isEditing ? 'Editar Variante' : 'Nueva Variante'}</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="nombre">
              Nombre de la Variante *
            </label>
            <input
              type="text"
              id="nombre"
              className="form-input"
              placeholder='Ej: Negro - 15.6"'
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="sku">
              SKU
            </label>
            <input
              type="text"
              id="sku"
              className="form-input"
              placeholder="Ej: HP-PAV-15-NGR"
              value={formData.sku}
              onChange={(e) =>
                setFormData({ ...formData, sku: e.target.value })
              }
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="precioCompra">
                Precio de Compra (Referencial)
              </label>
              <input
                type="number"
                id="precioCompra"
                className="form-input"
                placeholder="0.00"
                min="0"
                step="0.01"
                value={formData.precioCompra || ''}
                onChange={(e) =>
                  setFormData({ ...formData, precioCompra: parseFloat(e.target.value) || 0 })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="precioVenta">
                Precio de Venta
              </label>
              <input
                type="number"
                id="precioVenta"
                className="form-input"
                placeholder="0.00"
                min="0"
                step="0.01"
                value={formData.precioVenta || ''}
                onChange={(e) =>
                  setFormData({ ...formData, precioVenta: parseFloat(e.target.value) || 0 })
                }
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={goBack}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save size={18} />
                  {isEditing ? 'Guardar Cambios' : 'Crear Variante'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VarianteForm;
