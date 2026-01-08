import { useState, useEffect } from 'react';
import type { FC } from 'react';
import {
  Package2,
  Search,
  Loader2,
  AlertCircle,
  X,
  Warehouse,
  Filter,
  DollarSign,
  Box,
} from 'lucide-react';
import { stockApi } from '../../../api/stock';
import type { StockDTO } from '../../../api/stock';
import { almacenesApi } from '../../../api/almacenes';
import type { AlmacenDTO } from '../../../api/almacenes';
import './StockPage.css';

const StockPage: FC = () => {
  const [stock, setStock] = useState<StockDTO[]>([]);
  const [almacenes, setAlmacenes] = useState<AlmacenDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAlmacenId, setSelectedAlmacenId] = useState<number | ''>('');

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!loading) {
      loadStock();
    }
  }, [selectedAlmacenId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [stockData, almacenesData] = await Promise.all([
        stockApi.getAll(),
        almacenesApi.getAll(),
      ]);
      setStock(stockData);
      setAlmacenes(almacenesData.filter(a => a.estado === 'activo'));
      setError('');
    } catch (err) {
      setError('Error al cargar el stock');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadStock = async () => {
    try {
      const almacenId = selectedAlmacenId || undefined;
      const data = await stockApi.getAll(almacenId as number | undefined);
      setStock(data);
    } catch (err) {
      console.error(err);
    }
  };

  const formatCurrency = (value?: number): string => {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(value);
  };

  const filteredStock = stock.filter(
    (s) =>
      s.productoNombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.varianteNombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.codigoLote?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate totals
  const totalStock = filteredStock.reduce((sum, s) => sum + s.stock, 0);
  const totalValue = filteredStock.reduce((sum, s) => sum + (s.valorTotal || 0), 0);

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando stock...</p>
      </div>
    );
  }

  return (
    <div className="stock-page">
      <div className="page-header">
        <div className="page-title">
          <Package2 size={28} />
          <div>
            <h1>Stock</h1>
            <p>Consulta de inventario actual</p>
          </div>
        </div>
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
          <div className="summary-icon">
            <Box size={24} />
          </div>
          <div className="summary-info">
            <span className="summary-label">Total Unidades</span>
            <span className="summary-value">{totalStock.toLocaleString()}</span>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-icon-success">
            <DollarSign size={24} />
          </div>
          <div className="summary-info">
            <span className="summary-label">Valor del Inventario</span>
            <span className="summary-value summary-value-success">{formatCurrency(totalValue)}</span>
          </div>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por producto, variante o SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        
        <div className="filter-box">
          <Filter size={16} />
          <select
            className="form-input"
            value={selectedAlmacenId}
            onChange={(e) => setSelectedAlmacenId(e.target.value ? parseInt(e.target.value) : '')}
          >
            <option value="">Todos los almacenes</option>
            {almacenes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-info">
          <span>{filteredStock.length} registros</span>
        </div>
      </div>

      {filteredStock.length === 0 ? (
        <div className="empty-state">
          <Package2 size={48} />
          <h3>No hay stock disponible</h3>
          <p>Registra compras para ingresar inventario</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Almacén</th>
                <th>Producto</th>
                <th>Variante</th>
                <th>SKU</th>
                <th>Lote</th>
                <th className="text-right">Stock</th>
                <th className="text-right">Costo Prom.</th>
                <th className="text-right">Valor Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredStock.map((item, index) => (
                <tr key={`${item.almacenId}-${item.varianteId}-${item.loteId || index}`}>
                  <td>
                    <div className="almacen-cell">
                      <Warehouse size={14} />
                      {item.almacenNombre}
                    </div>
                  </td>
                  <td>
                    <span className="product-name">{item.productoNombre}</span>
                  </td>
                  <td>{item.varianteNombre}</td>
                  <td>
                    {item.sku ? (
                      <code className="sku-badge">{item.sku}</code>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>
                    {item.codigoLote ? (
                      <span className="lote-badge">{item.codigoLote}</span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td className="text-right">
                    <span className={`stock-value ${item.stock <= 10 ? 'stock-low' : ''}`}>
                      {item.stock}
                    </span>
                  </td>
                  <td className="text-right">
                    <span className="cost-value">{formatCurrency(item.costoPromedio)}</span>
                  </td>
                  <td className="text-right">
                    <span className="total-value">{formatCurrency(item.valorTotal)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}><strong>Totales</strong></td>
                <td className="text-right"><strong>{totalStock.toLocaleString()}</strong></td>
                <td className="text-right">-</td>
                <td className="text-right"><strong className="total-value">{formatCurrency(totalValue)}</strong></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

export default StockPage;
