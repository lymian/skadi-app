import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, Warehouse } from 'lucide-react';
import { almacenesApi } from '../../../api/almacenes';
import type { AlmacenDTO } from '../../../api/almacenes';
import './AlmacenForm.css';

const AlmacenForm: FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<AlmacenDTO>({
    nombre: '',
    direccion: '',
    estado: 'activo',
  });

  useEffect(() => {
    if (isEditing && id) {
      fetchAlmacen(parseInt(id));
    }
  }, [id, isEditing]);

  const fetchAlmacen = async (almacenId: number) => {
    try {
      setLoading(true);
      const almacen = await almacenesApi.getById(almacenId);
      setFormData({
        nombre: almacen.nombre,
        direccion: almacen.direccion || '',
        estado: almacen.estado || 'activo',
      });
    } catch (err) {
      setError('Error al cargar el almacén');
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
      if (isEditing && id) {
        await almacenesApi.update(parseInt(id), formData);
      } else {
        await almacenesApi.create(formData);
      }
      navigate('/dashboard/almacenes');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Error al guardar el almacén');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando almacén...</p>
      </div>
    );
  }

  return (
    <div className="almacen-form-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/almacenes')}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <div className="form-container">
        <div className="form-header">
          <Warehouse size={24} />
          <h1>{isEditing ? 'Editar Almacén' : 'Nuevo Almacén'}</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="nombre">
              Nombre del Almacén *
            </label>
            <input
              type="text"
              id="nombre"
              className="form-input"
              placeholder="Ej: Almacén Central"
              value={formData.nombre}
              onChange={(e) =>
                setFormData({ ...formData, nombre: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="direccion">
              Dirección
            </label>
            <input
              type="text"
              id="direccion"
              className="form-input"
              placeholder="Ej: Av. Industrial 123, Lima"
              value={formData.direccion}
              onChange={(e) =>
                setFormData({ ...formData, direccion: e.target.value })
              }
            />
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

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/dashboard/almacenes')}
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
                  {isEditing ? 'Guardar Cambios' : 'Crear Almacén'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AlmacenForm;
