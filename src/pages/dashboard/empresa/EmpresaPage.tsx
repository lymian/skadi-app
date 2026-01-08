import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { Save, Loader2, Building2, AlertCircle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { empresaApi } from '../../../api/empresa';
import type { EmpresaDTO } from '../../../api/empresa';
import { usePermissions } from '../../../hooks/usePermissions';
import './EmpresaPage.css';

const EmpresaPage: FC = () => {
  const navigate = useNavigate();
  const { canEdit } = usePermissions();
  const readOnly = !canEdit('empresa');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState<EmpresaDTO>({
    nombre: '',
    ruc: '',
    direccion: '',
    telefono: '',
    email: '',
  });

  useEffect(() => {
    loadEmpresa();
  }, []);

  // Auto-hide success message
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const loadEmpresa = async () => {
    try {
      setLoading(true);
      const data = await empresaApi.getMe();
      setFormData(data);
      setError('');
    } catch (err) {
      setError('Error al cargar datos de la empresa');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    setError('');

    // Nombre obligatorio
    if (!formData.nombre.trim()) {
      setError('El nombre de la empresa es obligatorio');
      return false;
    }

    // RUC: 11 dígitos numéricos
    const rucRegex = /^\d{11}$/;
    if (!rucRegex.test(formData.ruc)) {
      setError('El RUC debe contener exactamente 11 dígitos');
      return false;
    }

    // Email: formato válido
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      setError('El formato del email no es válido');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      await empresaApi.updateMe(formData);
      setSuccess('Información actualizada correctamente');
      setError('');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Error al guardar los cambios');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando información...</p>
      </div>
    );
  }

  return (
    <div className="empresa-page">
      <div className="page-header">
        <div className="page-title">
          <Building2 size={28} />
          <div>
            <h1>Mi Empresa</h1>
            <p>Información y configuración de tu empresa</p>
          </div>
        </div>
      </div>

      <div className="form-container">
        <div className="form-header">
          <h2>Datos de la Empresa</h2>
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

        {success && (
          <div className="alert alert-success">
            <AlertCircle size={18} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="nombre">
              Nombre de la Empresa *
            </label>
            <input
              type="text"
              id="nombre"
              className="form-input"
              placeholder="Ej: Mi Empresa S.A.C."
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
              disabled={readOnly}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="ruc">
              RUC *
            </label>
            <input
              type="text"
              id="ruc"
              className="form-input"
              placeholder="20123456789"
              value={formData.ruc}
              onChange={(e) => {
                // Solo permitir números
                const value = e.target.value.replace(/\D/g, '');
                setFormData({ ...formData, ruc: value });
              }}
              maxLength={11}
              required
              disabled={readOnly}
            />
            <p className="form-hint">Debe contener 11 dígitos numéricos</p>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="direccion">
              Dirección
            </label>
            <input
              type="text"
              id="direccion"
              className="form-input"
              placeholder="Av. Larco 123, Oficina 401"
              value={formData.direccion}
              onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
              disabled={readOnly}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="telefono">
              Teléfono
            </label>
            <input
              type="text"
              id="telefono"
              className="form-input"
              placeholder="+51 987654321"
              value={formData.telefono}
              onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
              disabled={readOnly}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="form-input"
              placeholder="contacto@miempresa.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={readOnly}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/dashboard')}
            >
              {readOnly ? 'Volver' : 'Cancelar'}
            </button>
            {!readOnly && (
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
                    Guardar Cambios
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmpresaPage;
