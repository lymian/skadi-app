import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Loader2,
  Layers,
  Package,
} from 'lucide-react';
import { productosApi } from '../../../api/productos';
import { variantesApi } from '../../../api/variantes';
import type { ProductoDTO } from '../../../api/productos';
import type { VarianteDTO } from '../../../api/variantes';
import './VariantesPage.css';

const VariantesPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const productoId = parseInt(id || '0');

  const [producto, setProducto] = useState<ProductoDTO | null>(null);
  const [variantes, setVariantes] = useState<VarianteDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    if (productoId) {
      fetchData();
    }
  }, [productoId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productoData, variantesData] = await Promise.all([
        productosApi.getById(productoId),
        variantesApi.getByProducto(productoId),
      ]);
      setProducto(productoData);
      setVariantes(variantesData);
    } catch (err) {
      setError('Error al cargar los datos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (varianteId: number) => {
    if (!confirm('¿Estás seguro de eliminar esta variante?')) return;

    setDeleteId(varianteId);
    try {
      await variantesApi.delete(varianteId);
      setVariantes(variantes.filter((v) => v.id !== varianteId));
    } catch (err) {
      setError('Error al eliminar la variante');
      console.error(err);
    } finally {
      setDeleteId(null);
    }
  };

  const formatCurrency = (value?: number): string => {
    if (!value) return '-';
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(value);
  };

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando variantes...</p>
      </div>
    );
  }

  return (
    <div className="variantes-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/productos')}
        >
          <ArrowLeft size={18} />
          Volver a Productos
        </button>
      </div>

      <div className="product-banner">
        <div className="banner-icon">
          <Package size={32} />
        </div>
        <div className="banner-content">
          <h1>{producto?.nombre}</h1>
          <div className="banner-meta">
            <span className="badge badge-info">{producto?.codigo}</span>
            <span>{producto?.categoria}</span>
          </div>
        </div>
        <Link
          to={`/dashboard/productos/${productoId}/variantes/nueva`}
          className="btn btn-primary"
        >
          <Plus size={18} />
          Nueva Variante
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="section-header">
        <Layers size={20} />
        <h2>Variantes ({variantes.length})</h2>
      </div>

      {variantes.length === 0 ? (
        <div className="empty-state">
          <Layers size={48} />
          <h3>No hay variantes</h3>
          <p>Agrega variantes para este producto</p>
          <Link
            to={`/dashboard/productos/${productoId}/variantes/nueva`}
            className="btn btn-primary"
          >
            <Plus size={18} />
            Crear Variante
          </Link>
        </div>
      ) : (
        <div className="variantes-grid">
          {variantes.map((variante) => (
            <div key={variante.id} className="variante-card">
              <div className="variante-info">
                <h3>{variante.nombre}</h3>
                {variante.sku && (
                  <code className="variante-sku">{variante.sku}</code>
                )}
                <div className="variante-prices">
                  <div className="price-item">
                    <span className="price-label">P. Compra</span>
                    <span className="price-value">{formatCurrency(variante.precioCompra)}</span>
                  </div>
                  <div className="price-item">
                    <span className="price-label">P. Venta</span>
                    <span className="price-value price-sale">{formatCurrency(variante.precioVenta)}</span>
                  </div>
                </div>
              </div>
              <div className="variante-actions">
                <Link
                  to={`/dashboard/productos/${productoId}/variantes/${variante.id}/editar`}
                  className="btn btn-sm btn-ghost"
                  title="Editar"
                >
                  <Edit size={16} />
                </Link>
                <button
                  className="btn btn-sm btn-ghost btn-danger-text"
                  onClick={() => handleDelete(variante.id!)}
                  disabled={deleteId === variante.id}
                  title="Eliminar"
                >
                  {deleteId === variante.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VariantesPage;
