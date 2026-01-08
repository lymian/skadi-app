import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Plus,
  Search,
  Eye,
  Loader2,
  AlertCircle,
  X,
  Calendar,
  FileText,
  User,
} from 'lucide-react';
import { ventasApi } from '../../../api/movimientos';
import type { VentaDTO } from '../../../api/movimientos';
import { usePermissions } from '../../../hooks/usePermissions';
import './VentasPage.css';

const VentasPage: FC = () => {
  const { canCreate } = usePermissions();
  const [ventas, setVentas] = useState<VentaDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVentas();
  }, []);

  const fetchVentas = async () => {
    try {
      setLoading(true);
      const data = await ventasApi.getAll();
      setVentas(data);
      setError('');
    } catch (err) {
      setError('Error al cargar las ventas');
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

  const filteredVentas = ventas.filter(
    (v) =>
      v.cliente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.numeroDocumento?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando ventas...</p>
      </div>
    );
  }

  return (
    <div className="ventas-page">
      <div className="page-header">
        <div className="page-title">
          <TrendingUp size={28} />
          <div>
            <h1>Ventas</h1>
            <p>Registro de salidas de inventario</p>
          </div>
        </div>
        {canCreate('ventas') && (
          <Link to="/dashboard/ventas/nueva" className="btn btn-primary">
            <Plus size={18} />
            Nueva Venta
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
            placeholder="Buscar por cliente o documento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="toolbar-info">
          <span>{filteredVentas.length} ventas</span>
        </div>
      </div>

      {filteredVentas.length === 0 ? (
        <div className="empty-state">
          <TrendingUp size={48} />
          <h3>No hay ventas registradas</h3>
          <p>Registra tu primera venta para descontar inventario</p>
          {canCreate('ventas') && (
            <Link to="/dashboard/ventas/nueva" className="btn btn-primary">
              <Plus size={18} />
              Registrar Venta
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
                <th>Cliente</th>
                <th>Ítems</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredVentas.map((venta) => (
                <tr key={venta.id}>
                  <td>
                    <div className="date-cell">
                      <Calendar size={14} />
                      {formatDate(venta.fecha)}
                    </div>
                  </td>
                  <td>
                    {venta.numeroDocumento ? (
                      <div className="doc-cell">
                        <FileText size={14} />
                        <code>{venta.numeroDocumento}</code>
                      </div>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>
                    {venta.cliente ? (
                      <div className="client-cell">
                        <User size={14} />
                        {venta.cliente}
                      </div>
                    ) : (
                      <span className="text-muted">Sin cliente</span>
                    )}
                  </td>
                  <td>
                    <span className="badge badge-info">
                      {venta.detalles?.length || 0} productos
                    </span>
                  </td>
                  <td>
                    <span className="total-value">{formatCurrency(venta.total)}</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <Link
                        to={`/dashboard/ventas/${venta.id}`}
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

export default VentasPage;
