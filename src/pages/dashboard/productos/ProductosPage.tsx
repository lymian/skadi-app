import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Loader2,
  AlertCircle,
  Layers,
  X,
  AlertTriangle,
} from 'lucide-react';
import { productosApi } from '../../../api/productos';
import type { ProductoDTO } from '../../../api/productos';
import { usePermissions } from '../../../hooks/usePermissions';
import './ProductosPage.css';

// Delete Confirmation Modal
interface DeleteModalProps {
  isOpen: boolean;
  producto: ProductoDTO | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteModal: FC<DeleteModalProps> = ({ isOpen, producto, isDeleting, onConfirm, onCancel }) => {
  if (!isOpen || !producto) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel}>
          <X size={20} />
        </button>
        
        <div className="modal-icon modal-icon-danger">
          <AlertTriangle size={32} />
        </div>
        
        <h2>Eliminar Producto</h2>
        <p>
          ¿Estás seguro que deseas eliminar el producto <strong>{producto.nombre}</strong>?
        </p>
        <p className="modal-warning">
          Esta acción no se puede deshacer. Se eliminarán también todas las variantes asociadas.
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

const ProductosPage: FC = () => {
  const { canCreate, canEdit, canDelete } = usePermissions();
  const [productos, setProductos] = useState<ProductoDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    producto: ProductoDTO | null;
    isDeleting: boolean;
  }>({
    isOpen: false,
    producto: null,
    isDeleting: false,
  });

  useEffect(() => {
    fetchProductos();
  }, []);

  // Auto-hide success message
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const fetchProductos = async () => {
    try {
      setLoading(true);
      const data = await productosApi.getAll();
      setProductos(data);
      setError('');
    } catch (err) {
      setError('Error al cargar los productos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (producto: ProductoDTO) => {
    setDeleteModal({
      isOpen: true,
      producto,
      isDeleting: false,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      producto: null,
      isDeleting: false,
    });
  };

  const handleDelete = async () => {
    if (!deleteModal.producto) return;

    setDeleteModal(prev => ({ ...prev, isDeleting: true }));
    
    try {
      await productosApi.delete(deleteModal.producto.id);
      setProductos(productos.filter((p) => p.id !== deleteModal.producto?.id));
      setSuccess(`Producto "${deleteModal.producto.nombre}" eliminado correctamente`);
      closeDeleteModal();
    } catch (err: unknown) {
      const error = err as { response?: { status?: number; data?: { message?: string } } };
      
      if (error.response?.status === 404) {
        setError('El producto no existe o ya fue eliminado');
        setProductos(productos.filter((p) => p.id !== deleteModal.producto?.id));
      } else if (error.response?.status === 400) {
        setError(error.response?.data?.message || 'No se puede eliminar: el producto tiene movimientos asociados');
      } else {
        setError(error.response?.data?.message || 'Error al eliminar el producto');
      }
      
      closeDeleteModal();
      console.error(err);
    }
  };

  const filteredProductos = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.categoria.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando productos...</p>
      </div>
    );
  }

  return (
    <div className="productos-page">
      <div className="page-header">
        <div className="page-title">
          <Package size={28} />
          <div>
            <h1>Productos</h1>
            <p>Gestiona tus productos y sus variantes</p>
          </div>
        </div>
        {canCreate('productos') && (
          <Link to="/dashboard/productos/nuevo" className="btn btn-primary">
            <Plus size={18} />
            Nuevo Producto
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
            placeholder="Buscar por código, nombre o categoría..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="toolbar-info">
          <span>{filteredProductos.length} productos</span>
        </div>
      </div>

      {filteredProductos.length === 0 ? (
        <div className="empty-state">
          <Package size={48} />
          <h3>No hay productos</h3>
          <p>Comienza agregando tu primer producto</p>
        {canCreate('productos') && (
          <Link to="/dashboard/productos/nuevo" className="btn btn-primary">
            <Plus size={18} />
            Crear Producto
          </Link>
        )}
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Unidad</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredProductos.map((producto) => (
                <tr key={producto.id}>
                  <td>
                    <code className="product-code">{producto.codigo}</code>
                  </td>
                  <td>
                    <div className="product-info">
                      <span className="product-name">{producto.nombre}</span>
                      {producto.descripcion && (
                        <span className="product-desc">{producto.descripcion}</span>
                      )}
                    </div>
                  </td>
                  <td>{producto.categoria}</td>
                  <td>{producto.unidadBase}</td>
                  <td>
                    <span
                      className={`badge ${
                        producto.estado === 'activo' ? 'badge-success' : 'badge-error'
                      }`}
                    >
                      {producto.estado}
                    </span>
                  </td>
                  <td>
                      <div className="action-buttons">
                        <Link
                          to={`/dashboard/productos/${producto.id}/variantes`}
                          className="btn btn-sm btn-ghost"
                          title="Ver variantes"
                        >
                          <Layers size={16} />
                        </Link>
                        {canEdit('productos') && (
                          <Link
                            to={`/dashboard/productos/${producto.id}/editar`}
                            className="btn btn-sm btn-ghost"
                            title="Editar"
                          >
                            <Edit size={16} />
                          </Link>
                        )}
                        {canDelete('productos') && (
                          <button
                            className="btn btn-sm btn-ghost btn-danger-text"
                            onClick={() => openDeleteModal(producto)}
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        producto={deleteModal.producto}
        isDeleting={deleteModal.isDeleting}
        onConfirm={handleDelete}
        onCancel={closeDeleteModal}
      />
    </div>
  );
};

export default ProductosPage;
