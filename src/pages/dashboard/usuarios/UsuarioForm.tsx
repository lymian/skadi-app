import { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, UserPlus } from 'lucide-react';
import { usuariosApi } from '../../../api/usuarios';
import type { UsuarioDTO } from '../../../api/usuarios';
import './UsuarioForm.css';

const UsuarioForm: FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<UsuarioDTO>({
    username: '',
    password: '',
    rol: 'operador'
  });

  useEffect(() => {
    if (isEditing && id) {
      fetchUsuario(parseInt(id));
    }
  }, [id, isEditing]);

  const fetchUsuario = async (userId: number) => {
    try {
      setLoading(true);
      const usuario = await usuariosApi.getById(userId);
      const { password, ...rest } = usuario;
      setFormData({ ...rest, password: '' });
    } catch (err) {
      setError('Error al cargar el usuario');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.username.trim()) {
      setError('El nombre de usuario es requerido');
      return;
    }

    if (!isEditing && !formData.password) {
      setError('La contraseña es requerida para nuevos usuarios');
      return;
    }

    setSaving(true);
    try {
      const dataToSend = { ...formData };
      
      if (isEditing && !dataToSend.password) {
        delete dataToSend.password;
      }

      if (isEditing && id) {
        await usuariosApi.update(parseInt(id), dataToSend);
      } else {
        await usuariosApi.create(dataToSend);
      }
      navigate('/dashboard/usuarios');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Error al guardar el usuario');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando usuario...</p>
      </div>
    );
  }

  return (
    <div className="usuario-form-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/usuarios')}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <div className="form-container">
        <div className="form-header">
          <UserPlus size={24} />
          <h1>{isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">
              Nombre de Usuario *
            </label>
            <input
              type="text"
              id="username"
              className="form-input"
              placeholder="ej. juan.perez"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Contraseña {isEditing && '(dejar en blanco para mantener actual)'}
            </label>
            <input
              type="password"
              id="password"
              className="form-input"
              placeholder={isEditing ? '••••••••' : 'Ingrese contraseña'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!isEditing}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Rol del Usuario</label>
            <div className="toggle-group">
              <button
                type="button"
                className={`toggle-btn ${formData.rol === 'consulta' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, rol: 'consulta' })}
              >
                Solo Lectura
              </button>
              <button
                type="button"
                className={`toggle-btn ${formData.rol === 'operador' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, rol: 'operador' })}
              >
                Operador
              </button>
              <button
                type="button"
                className={`toggle-btn ${formData.rol === 'admin' ? 'active' : ''}`}
                onClick={() => setFormData({ ...formData, rol: 'admin' })}
              >
                Administrador
              </button>
            </div>
            <p className="form-hint">
              {formData.rol === 'admin' && 'Acceso total a todos los módulos y configuración.'}
              {formData.rol === 'operador' && 'Acceso a inventario y movimientos. Sin acceso a configuración.'}
              {formData.rol === 'consulta' && 'Solo puede ver datos, no puede crear ni modificar nada.'}
            </p>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/dashboard/usuarios')}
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
                  {isEditing ? 'Guardar Cambios' : 'Crear Usuario'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UsuarioForm;
