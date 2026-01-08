import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import {
  Settings2,
  Search,
  Plus,
  Loader2,
  AlertCircle,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { ajustesApi } from '../../../api/movimientos';
import type { AjusteDTO } from '../../../api/movimientos';
import { usePermissions } from '../../../hooks/usePermissions';
import './AjustesPage.css';

const AjustesPage: FC = () => {
  const { canCreate } = usePermissions();
  const [ajustes, setAjustes] = useState<AjusteDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadAjustes();
  }, []);

  const loadAjustes = async () => {
    try {
      setLoading(true);
      const data = await ajustesApi.getAll();
      setAjustes(data);
      setError('');
    } catch (err) {
      setError('Error al cargar los ajustes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDiferencia = (ajuste: AjusteDTO): number | null => {
    if (ajuste.stockAntes === undefined) return null;
    return ajuste.nuevoStock - ajuste.stockAntes;
  };

  const filteredAjustes = ajustes.filter(
    (a) =>
      a.motivo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.almacenNombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.varianteNombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.codigoLote?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando ajustes...</p>
      </div>
    );
  }

  return (
    <div className="ajustes-page">
      <div className="page-header">
        <div className="page-title">
          <Settings2 size={28} />
          <div>
            <h1>Ajustes de Inventario</h1>
            <p>Correcciones, pérdidas e inventario físico</p>
          </div>
        </div>
        {canCreate('ajustes') && (
          <Link to="/dashboard/ajustes/nuevo" className="btn btn-primary">
            <Plus size={18} />
            Nuevo Ajuste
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
            placeholder="Buscar por motivo, almacén o producto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="toolbar-info">
          <span>{filteredAjustes.length} ajustes</span>
        </div>
      </div>

      {filteredAjustes.length === 0 ? (
        <div className="empty-state">
          <Settings2 size={48} />
          <h3>No hay ajustes registrados</h3>
          <p>Los ajustes permiten corregir diferencias de inventario</p>
          {canCreate('ajustes') && (
            <Link to="/dashboard/ajustes/nuevo" className="btn btn-primary">
              <Plus size={18} />
              Registrar Ajuste
            </Link>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Almacén</th>
                <th>Producto / Variante</th>
                <th>Motivo</th>
                <th className="text-right">Nuevo Stock</th>
              </tr>
            </thead>
            <tbody>
              {filteredAjustes.map((ajuste) => {
                const diferencia = getDiferencia(ajuste);
                return (
                  <tr key={ajuste.id}>
                    <td>
                      <span className="date-cell">{formatDate(ajuste.fecha)}</span>
                    </td>
                    <td>
                      <span className="almacen-name">{ajuste.almacenNombre || `Almacén #${ajuste.almacenId}`}</span>
                    </td>
                    <td>
                      <div className="producto-cell">
                        <span className="variante-nombre">{ajuste.varianteNombre || `Variante #${ajuste.varianteId}`}</span>
                        {ajuste.codigoLote && (
                          <span className="lote-badge">{ajuste.codigoLote}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="motivo">{ajuste.motivo}</span>
                    </td>
                    <td className="text-right">
                      <div className="stock-cell">
                        {diferencia !== null && (
                          <span className={`diferencia ${diferencia >= 0 ? 'positiva' : 'negativa'}`}>
                            {diferencia >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                            {Math.abs(diferencia)}
                          </span>
                        )}
                        <span className="nuevo-stock">{ajuste.nuevoStock}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AjustesPage;
