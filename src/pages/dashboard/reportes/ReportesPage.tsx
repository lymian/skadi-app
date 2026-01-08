import { useState, useEffect } from 'react';
import type { FC } from 'react';
import {
  FileBarChart,
  Loader2,
  AlertCircle,
  X,
  DollarSign,
  Package,
  AlertTriangle,
  Calendar,
  TrendingDown,
  RefreshCw,
} from 'lucide-react';
import { reportesApi } from '../../../api/reportes';
import { stockApi } from '../../../api/stock';
import type { StockDTO } from '../../../api/stock';
import type { LoteDTO } from '../../../api/lotes';
import './ReportesPage.css';

type TabType = 'resumen' | 'bajo-stock' | 'lotes-vencer';

const ReportesPage: FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('resumen');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Data
  const [stockData, setStockData] = useState<StockDTO[]>([]);
  const [bajoStock, setBajoStock] = useState<StockDTO[]>([]);
  const [lotesVencer, setLotesVencer] = useState<LoteDTO[]>([]);

  // Config
  const [stockMinimo, setStockMinimo] = useState(10);
  const [diasVencimiento, setDiasVencimiento] = useState(30);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [allStockData, bajoStockData, lotesData] = await Promise.all([
        stockApi.getAll(),
        reportesApi.getBajoStock(stockMinimo),
        reportesApi.getLotesPorVencer(diasVencimiento),
      ]);
      setStockData(allStockData);
      setBajoStock(bajoStockData);
      setLotesVencer(lotesData);
      setError('');
    } catch (err) {
      setError('Error al cargar reportes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reloadBajoStock = async () => {
    try {
      const data = await reportesApi.getBajoStock(stockMinimo);
      setBajoStock(data);
    } catch (err) {
      console.error(err);
    }
  };

  const reloadLotesVencer = async () => {
    try {
      const data = await reportesApi.getLotesPorVencer(diasVencimiento);
      setLotesVencer(data);
    } catch (err) {
      console.error(err);
    }
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(value);
  };

  // Calculate totals from stockData (same as StockPage)
  const totalStock = stockData.reduce((sum, s) => sum + s.stock, 0);
  const totalValue = stockData.reduce((sum, s) => sum + (s.valorTotal || 0), 0);

  const formatDate = (dateStr?: string): string => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando reportes...</p>
      </div>
    );
  }

  return (
    <div className="reportes-page">
      <div className="page-header">
        <div className="page-title">
          <FileBarChart size={28} />
          <div>
            <h1>Reportes</h1>
            <p>Análisis y alertas del inventario</p>
          </div>
        </div>
        <button className="btn btn-ghost" onClick={loadData}>
          <RefreshCw size={18} />
          Actualizar
        </button>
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

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="card-icon valor">
            <DollarSign size={24} />
          </div>
          <div className="card-content">
            <span className="card-label">Valor del Inventario</span>
            <span className="card-value">{formatCurrency(totalValue)}</span>
          </div>
        </div>

        <div className="summary-card">
          <div className="card-icon stock">
            <Package size={24} />
          </div>
          <div className="card-content">
            <span className="card-label">Total Unidades</span>
            <span className="card-value">{totalStock.toLocaleString()}</span>
          </div>
        </div>

        <div className="summary-card warning" onClick={() => setActiveTab('bajo-stock')}>
          <div className="card-icon bajo">
            <TrendingDown size={24} />
          </div>
          <div className="card-content">
            <span className="card-label">Bajo Stock</span>
            <span className="card-value">{bajoStock.length}</span>
          </div>
        </div>

        <div className="summary-card danger" onClick={() => setActiveTab('lotes-vencer')}>
          <div className="card-icon vencer">
            <Calendar size={24} />
          </div>
          <div className="card-content">
            <span className="card-label">Lotes por Vencer</span>
            <span className="card-value">{lotesVencer.length}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'resumen' ? 'active' : ''}`}
            onClick={() => setActiveTab('resumen')}
          >
            Valorización
          </button>
          <button
            className={`tab ${activeTab === 'bajo-stock' ? 'active' : ''}`}
            onClick={() => setActiveTab('bajo-stock')}
          >
            <AlertTriangle size={14} />
            Bajo Stock ({bajoStock.length})
          </button>
          <button
            className={`tab ${activeTab === 'lotes-vencer' ? 'active' : ''}`}
            onClick={() => setActiveTab('lotes-vencer')}
          >
            <Calendar size={14} />
            Lotes por Vencer ({lotesVencer.length})
          </button>
        </div>

        {/* Resumen Tab */}
        {activeTab === 'resumen' && (
          <div className="tab-content">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Almacén</th>
                    <th>SKU</th>
                    <th className="text-right">Stock</th>
                    <th className="text-right">Costo Promedio</th>
                    <th className="text-right">Valor Total</th>
                  </tr>
                </thead>
                <tbody>
                  {stockData.map((item: StockDTO, idx: number) => (
                    <tr key={idx}>
                      <td>
                        <div className="producto-cell">
                          <span className="producto-nombre">{item.productoNombre}</span>
                          <span className="variante-nombre">{item.varianteNombre}</span>
                        </div>
                      </td>
                      <td>{item.almacenNombre}</td>
                      <td>
                        {item.sku ? (
                          <code className="sku-badge">{item.sku}</code>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="text-right">{item.stock}</td>
                      <td className="text-right">{formatCurrency(item.costoPromedio)}</td>
                      <td className="text-right valor-total">{formatCurrency(item.valorTotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3}><strong>Totales</strong></td>
                    <td className="text-right"><strong>{totalStock.toLocaleString()}</strong></td>
                    <td></td>
                    <td className="text-right valor-total"><strong>{formatCurrency(totalValue)}</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {/* Bajo Stock Tab */}
        {activeTab === 'bajo-stock' && (
          <div className="tab-content">
            <div className="filter-bar">
              <label>Stock mínimo:</label>
              <input
                type="number"
                className="form-input input-sm"
                value={stockMinimo}
                onChange={(e) => setStockMinimo(parseInt(e.target.value) || 0)}
                min="0"
                style={{ width: '80px' }}
              />
              <button className="btn btn-sm btn-ghost" onClick={reloadBajoStock}>
                <RefreshCw size={14} />
                Aplicar
              </button>
            </div>

            {bajoStock.length === 0 ? (
              <div className="empty-state">
                <Package size={48} />
                <h3>Sin alertas de stock bajo</h3>
                <p>Todos los productos tienen stock mayor a {stockMinimo} unidades</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Almacén</th>
                      <th className="text-right">Stock Actual</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bajoStock.map((item, idx) => (
                      <tr key={idx} className="row-warning">
                        <td>
                          <div className="producto-cell">
                            <span className="producto-nombre">{item.productoNombre}</span>
                            <span className="variante-nombre">{item.varianteNombre}</span>
                          </div>
                        </td>
                        <td>{item.almacenNombre}</td>
                        <td className="text-right">
                          <span className="stock-bajo">{item.stock}</span>
                        </td>
                        <td>
                          <span className="badge badge-warning">
                            <AlertTriangle size={12} />
                            Bajo Stock
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Lotes por Vencer Tab */}
        {activeTab === 'lotes-vencer' && (
          <div className="tab-content">
            <div className="filter-bar">
              <label>Días para vencimiento:</label>
              <input
                type="number"
                className="form-input input-sm"
                value={diasVencimiento}
                onChange={(e) => setDiasVencimiento(parseInt(e.target.value) || 30)}
                min="1"
                style={{ width: '80px' }}
              />
              <button className="btn btn-sm btn-ghost" onClick={reloadLotesVencer}>
                <RefreshCw size={14} />
                Aplicar
              </button>
            </div>

            {lotesVencer.length === 0 ? (
              <div className="empty-state">
                <Calendar size={48} />
                <h3>Sin lotes próximos a vencer</h3>
                <p>No hay lotes que venzan en los próximos {diasVencimiento} días</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Lote</th>
                      <th>Variante</th>
                      <th>F. Vencimiento</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lotesVencer.map((lote) => {
                      const isExpired = lote.fechaVencimiento && new Date(lote.fechaVencimiento) < new Date();
                      return (
                        <tr key={lote.id} className={isExpired ? 'row-danger' : 'row-warning'}>
                          <td>
                            <code className="lote-code">{lote.codigoLote}</code>
                          </td>
                          <td>Variante #{lote.varianteId}</td>
                          <td>{formatDate(lote.fechaVencimiento)}</td>
                          <td>
                            {isExpired ? (
                              <span className="badge badge-error">
                                <AlertCircle size={12} />
                                Vencido
                              </span>
                            ) : (
                              <span className="badge badge-warning">
                                <Calendar size={12} />
                                Próximo a vencer
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportesPage;
