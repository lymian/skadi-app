import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Plus,
  Search,
  Eye,
  Loader2,
  AlertCircle,
  X,
  Calendar,
  FileText,
} from 'lucide-react';
import { comprasApi } from '../../../api/movimientos';
import type { CompraDTO } from '../../../api/movimientos';
import { usePermissions } from '../../../hooks/usePermissions';
import './ComprasPage.css';

const ComprasPage: FC = () => {
  const { canCreate } = usePermissions();
  const [compras, setCompras] = useState<CompraDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCompras();
  }, []);

  const fetchCompras = async () => {
    try {
      setLoading(true);
      const data = await comprasApi.getAll();
      setCompras(data);
      setError('');
    } catch (err) {
      setError('Error al cargar las compras');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value?: number): string => {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(value);
  };

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredCompras = compras.filter(
    (c) =>
      c.proveedor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.numeroDocumento?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando compras...</p>
      </div>
    );
  }

  return (
    <div className="compras-page">
      <div className="page-header">
        <div className="page-title">
          <ShoppingCart size={28} />
          <div>
            <h1>Compras</h1>
            <p>Registro de entradas de inventario</p>
          </div>
        </div>
        {canCreate('compras') && (
          <Link to="/dashboard/compras/nueva" className="btn btn-primary">
            <Plus size={18} />
            Nueva Compra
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

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por proveedor o documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="toolbar-info">
          <span>{filteredCompras.length} compras</span>
        </div>
      </div>

      {filteredCompras.length === 0 ? (
        <div className="empty-state">
          <ShoppingCart size={48} />
          <h3>No hay compras registradas</h3>
          <p>Registra tu primera compra para ingresar inventario</p>
          {canCreate('compras') && (
            <Link to="/dashboard/compras/nueva" className="btn btn-primary">
              <Plus size={18} />
              Registrar Compra
            </Link>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Documento</th>
                <th>Proveedor</th>
                <th>Ítems</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredCompras.map((compra) => (
                <tr key={compra.id}>
                  <td>
                    <div className="date-cell">
                      <Calendar size={14} />
                      {formatDate(compra.fecha)}
                    </div>
                  </td>
                  <td>
                    {compra.numeroDocumento ? (
                      <div className="doc-cell">
                        <FileText size={14} />
                        <code>{compra.numeroDocumento}</code>
                      </div>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>{compra.proveedor || <span className="text-muted">Sin proveedor</span>}</td>
                  <td>
                    <span className="badge badge-info">
                      {compra.detalles?.length || 0} productos
                    </span>
                  </td>
                  <td>
                    <span className="total-value">{formatCurrency(compra.total)}</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link
                        to={`/dashboard/compras/${compra.id}`}
                        className="btn btn-sm btn-ghost"
                        title="Ver detalle"
                      >
                        <Eye size={16} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ComprasPage;
