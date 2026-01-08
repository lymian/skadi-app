import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import {
  Warehouse,
  Plus,
  Search,
  Edit,
  Trash2,
  Loader2,
  AlertCircle,
  X,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import { almacenesApi } from '../../../api/almacenes';
import type { AlmacenDTO } from '../../../api/almacenes';
import { usePermissions } from '../../../hooks/usePermissions';
import './AlmacenesPage.css';

// Delete Confirmation Modal
interface DeleteModalProps {
  isOpen: boolean;
  almacen: AlmacenDTO | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteModal: FC<DeleteModalProps> = ({ isOpen, almacen, isDeleting, onConfirm, onCancel }) => {
  if (!isOpen || !almacen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel}>
          <X size={20} />
        </button>
        
        <div className="modal-icon modal-icon-danger">
          <AlertTriangle size={32} />
        </div>
        
        <h2>Eliminar Almacén</h2>
        <p>
          ¿Estás seguro que deseas eliminar el almacén <strong>{almacen.nombre}</strong>?
        </p>
        <p className="modal-warning">
          Esta acción no se puede deshacer. El almacén no debe tener stock asociado.
        </p>
        
        <div className="modal-actions">
          <button 
            className="btn btn-ghost" 
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancelar
          </button>
          <button 
            className="btn btn-danger" 
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Eliminando...
              </>
            ) : (
              <>
                <Trash2 size={18} />
                Eliminar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

const AlmacenesPage: FC = () => {
  const { canCreate, canEdit, canDelete } = usePermissions();
  const [almacenes, setAlmacenes] = useState<AlmacenDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    almacen: AlmacenDTO | null;
    isDeleting: boolean;
  }>({
    isOpen: false,
    almacen: null,
    isDeleting: false,
  });

  useEffect(() => {
    fetchAlmacenes();
  }, []);

  // Auto-hide success message
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const fetchAlmacenes = async () => {
    try {
      setLoading(true);
      const data = await almacenesApi.getAll();
      setAlmacenes(data);
      setError('');
    } catch (err) {
      setError('Error al cargar los almacenes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (almacen: AlmacenDTO) => {
    setDeleteModal({
      isOpen: true,
      almacen,
      isDeleting: false,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      almacen: null,
      isDeleting: false,
    });
  };

  const handleDelete = async () => {
    if (!deleteModal.almacen?.id) return;

    setDeleteModal(prev => ({ ...prev, isDeleting: true }));
    
    try {
      await almacenesApi.delete(deleteModal.almacen.id);
      setAlmacenes(almacenes.filter((a) => a.id !== deleteModal.almacen?.id));
      setSuccess(`Almacén "${deleteModal.almacen.nombre}" eliminado correctamente`);
      closeDeleteModal();
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: { message?: string } } };
      
      if (error.response?.status === 404) {
        setError('El almacén no existe o ya fue eliminado');
        setAlmacenes(almacenes.filter((a) => a.id !== deleteModal.almacen?.id));
      } else if (error.response?.status === 400) {
        setError(error.response?.data?.message || 'No se puede eliminar: el almacén tiene stock asociado');
      } else {
        setError(error.response?.data?.message || 'Error al eliminar el almacén');
      }
      
      closeDeleteModal();
      console.error(err);
    }
  };

  const filteredAlmacenes = almacenes.filter(
    (a) =>
      a.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.direccion?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando almacenes...</p>
      </div>
    );
  }

  return (
    <div className="almacenes-page">
      <div className="page-header">
        <div className="page-title">
          <Warehouse size={28} />
          <div>
            <h1>Almacenes</h1>
            <p>Gestiona tus bodegas y ubicaciones</p>
          </div>
        </div>
        {canCreate('almacenes') && (
          <Link to="/dashboard/almacenes/nuevo" className="btn btn-primary">
            <Plus size={18} />
            Nuevo Almacén
          </Link>
        )}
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

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre o dirección..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="toolbar-info">
          <span>{filteredAlmacenes.length} almacenes</span>
        </div>
      </div>

      {filteredAlmacenes.length === 0 ? (
        <div className="empty-state">
          <Warehouse size={48} />
          <h3>No hay almacenes</h3>
          <p>Comienza agregando tu primer almacén</p>
          <Link to="/dashboard/almacenes/nuevo" className="btn btn-primary">
            <Plus size={18} />
            Crear Almacén
          </Link>
        </div>
      ) : (
        <div className="almacenes-grid">
          {filteredAlmacenes.map((almacen) => (
            <div key={almacen.id} className="almacen-card">
              <div className="almacen-icon">
                <Warehouse size={28} />
              </div>
              <div className="almacen-info">
                <h3>{almacen.nombre}</h3>
                {almacen.direccion && (
                  <p className="almacen-direccion">
                    <MapPin size={14} />
                    {almacen.direccion}
                  </p>
                )}
                <span
                  className={`badge ${
                    almacen.estado === 'activo' ? 'badge-success' : 'badge-error'
                  }`}
                >
                  {almacen.estado}
                </span>
              </div>
              <div className="almacen-actions">
                {canEdit('almacenes') && (
                  <Link
                    to={`/dashboard/almacenes/${almacen.id}/editar`}
                    className="btn btn-sm btn-ghost"
                    title="Editar"
                  >
                    <Edit size={16} />
                  </Link>
                )}
                {canDelete('almacenes') && (
                  <button
                    className="btn btn-sm btn-ghost btn-danger-text"
                    onClick={() => openDeleteModal(almacen)}
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        almacen={deleteModal.almacen}
        isDeleting={deleteModal.isDeleting}
        onConfirm={handleDelete}
        onCancel={closeDeleteModal}
      />
    </div>
  );
};

export default AlmacenesPage;
