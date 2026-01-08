import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { 
  Package, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  DollarSign,
  Boxes,
  ArrowUpRight,
  ArrowDownRight,
  Loader2
} from 'lucide-react';
import { reportesApi } from '../../../api/reportes';
import { stockApi } from '../../../api/stock';
import type { StockDTO } from '../../../api/stock';
import './Home.css';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: FC<{ size?: number; className?: string }>;
  trend?: 'up' | 'down';
  trendValue?: string;
  color: 'primary' | 'success' | 'warning' | 'error';
}

const KPICard: FC<KPICardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  trendValue,
  color 
}) => (
  <div className={`kpi-card kpi-${color}`}>
    <div className="kpi-icon">
      <Icon size={24} />
    </div>
    <div className="kpi-content">
      <span className="kpi-title">{title}</span>
      <span className="kpi-value">{value}</span>
      {subtitle && <span className="kpi-subtitle">{subtitle}</span>}
      {trend && trendValue && (
        <div className={`kpi-trend ${trend}`}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          <span>{trendValue}</span>
        </div>
      )}
    </div>
  </div>
);

const DashboardHome: FC = () => {
  const [loading, setLoading] = useState(true);
  const [stockTotal, setStockTotal] = useState(0);
  const [valorTotal, setValorTotal] = useState(0);
  const [bajoStock, setBajoStock] = useState<StockDTO[]>([]);
  const [lotesPorVencer, setLotesPorVencer] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allStockData, bajoStockData, lotesData] = await Promise.all([
          stockApi.getAll().catch(() => []),
          reportesApi.getBajoStock(10).catch(() => []),
          reportesApi.getLotesPorVencer(30).catch(() => []),
        ]);

        // Calculate totals from stock data (same as StockPage and ReportesPage)
        const calculatedTotalStock = allStockData.reduce((sum: number, s: StockDTO) => sum + s.stock, 0);
        const calculatedTotalValue = allStockData.reduce((sum: number, s: StockDTO) => sum + (s.valorTotal || 0), 0);

        setStockTotal(calculatedTotalStock);
        setValorTotal(calculatedTotalValue);
        setBajoStock(bajoStockData);
        setLotesPorVencer(lotesData.length);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(value);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-home">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Resumen general de tu inventario</p>
      </div>

      <div className="kpi-grid">
        <KPICard
          title="Stock Total"
          value={stockTotal.toLocaleString()}
          subtitle="unidades en inventario"
          icon={Boxes}
          color="primary"
        />
        <KPICard
          title="Valor del Inventario"
          value={formatCurrency(valorTotal)}
          subtitle="costo promedio ponderado"
          icon={DollarSign}
          color="success"
        />
        <KPICard
          title="Bajo Stock"
          value={bajoStock.length}
          subtitle="productos por debajo del mínimo"
          icon={AlertTriangle}
          color="warning"
        />
        <KPICard
          title="Lotes por Vencer"
          value={lotesPorVencer}
          subtitle="en los próximos 30 días"
          icon={Package}
          color="error"
        />
      </div>

      <div className="dashboard-sections">
        {/* Low Stock Section */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>
              <AlertTriangle size={20} />
              Productos con Bajo Stock
            </h2>
          </div>
          <div className="section-content">
            {bajoStock.length === 0 ? (
              <div className="empty-state">
                <TrendingUp size={32} />
                <p>No hay productos con bajo stock</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>SKU</th>
                      <th>Almacén</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bajoStock.slice(0, 5).map((item, index) => (
                      <tr key={`${item.varianteId}-${item.almacenId}-${index}`}>
                        <td>
                          <div className="product-cell">
                            <span className="product-name">{item.productoNombre}</span>
                            <span className="variant-name">{item.varianteNombre}</span>
                          </div>
                        </td>
                        <td><code>{item.sku || '-'}</code></td>
                        <td>{item.almacenNombre}</td>
                        <td>
                          <span className="badge badge-warning">{item.stock}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Quick Stats */}
        <section className="dashboard-section stats-section">
          <div className="section-header">
            <h2>
              <TrendingDown size={20} />
              Estadísticas Rápidas
            </h2>
          </div>
          <div className="section-content">
            <div className="quick-stats">
              <div className="stat-item">
                <span className="stat-label">Costo Promedio General</span>
                <span className="stat-value">
                  {stockTotal > 0 ? formatCurrency(valorTotal / stockTotal) : formatCurrency(0)}
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Alertas Activas</span>
                <span className="stat-value">{bajoStock.length + lotesPorVencer}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default DashboardHome;
