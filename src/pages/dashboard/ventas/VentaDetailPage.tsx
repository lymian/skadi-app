import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  ShoppingCart,
  Calendar,
  FileText,
  Warehouse,
  User,
  Hash,
  AlertCircle,
} from 'lucide-react';
import { ventasApi } from '../../../api/movimientos';
import { almacenesApi } from '../../../api/almacenes';
import { variantesApi } from '../../../api/variantes';
import type { VentaDTO, VentaDetalleDTO } from '../../../api/movimientos';
import type { AlmacenDTO } from '../../../api/almacenes';
import './VentaDetailPage.css';

interface DetalleDisplay extends VentaDetalleDTO {
  varianteNombre?: string;
  productoNombre?: string;
}

const VentaDetailPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [venta, setVenta] = useState<VentaDTO | null>(null);
  const [almacen, setAlmacen] = useState<AlmacenDTO | null>(null);
  const [detallesDisplay, setDetallesDisplay] = useState<DetalleDisplay[]>([]);

  useEffect(() => {
    if (id) {
      loadVenta(parseInt(id));
    }
  }, [id]);

  const loadVenta = async (ventaId: number) => {
    try {
      setLoading(true);
      const data = await ventasApi.getById(ventaId);
      setVenta(data);

      // Load almacen
      if (data.almacenId) {
        try {
          const almacenData = await almacenesApi.getById(data.almacenId);
          setAlmacen(almacenData);
        } catch {
          // Almacen not found or no access
        }
      }

      // Load variante names for each detail
      const detallesWithNames: DetalleDisplay[] = await Promise.all(
        data.detalles.map(async (detalle) => {
          let varianteNombre = `Variante #${detalle.varianteId}`;
          let productoNombre = '';
          try {
            const variante = await variantesApi.getById(detalle.varianteId);
            varianteNombre = variante.nombre;
          } catch {
            // Variante not found
          }
          return { ...detalle, varianteNombre, productoNombre };
        })
      );
      setDetallesDisplay(detallesWithNames);
    } catch (err) {
      setError('Error al cargar la venta');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (value?: number) => {
    if (value === undefined) return 'S/ 0.00';
    return `S/ ${value.toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando venta...</p>
      </div>
    );
  }

  if (error || !venta) {
    return (
      <div className="error-page">
        <AlertCircle size={48} />
        <h2>Error</h2>
        <p>{error || 'No se encontró la venta'}</p>
        <Link to="/dashboard/ventas" className="btn btn-primary">
          Volver a Ventas
        </Link>
      </div>
    );
  }

  return (
    <div className="venta-detail-page">
      <div className="page-header">
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/dashboard/ventas')}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </div>

      <div className="detail-container">
        <div className="detail-header sale-header">
          <ShoppingCart size={24} />
          <div>
            <h1>Venta #{venta.id}</h1>
            <p className="detail-subtitle">{venta.numeroDocumento || 'Sin documento'}</p>
          </div>
          <div className="detail-total">
            <span className="label">Total</span>
            <span className="value">{formatCurrency(venta.total)}</span>
          </div>
        </div>

        <div className="info-grid">
          <div className="info-card">
            <div className="info-icon">
              <Calendar size={20} />
            </div>
            <div className="info-content">
              <span className="info-label">Fecha</span>
              <span className="info-value">{formatDate(venta.fecha)}</span>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">
              <User size={20} />
            </div>
            <div className="info-content">
              <span className="info-label">Cliente</span>
              <span className="info-value">{venta.cliente || 'No especificado'}</span>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">
              <FileText size={20} />
            </div>
            <div className="info-content">
              <span className="info-label">Documento</span>
              <span className="info-value">{venta.numeroDocumento || '-'}</span>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">
              <Warehouse size={20} />
            </div>
            <div className="info-content">
              <span className="info-label">Almacén</span>
              <span className="info-value">{almacen?.nombre || `Almacén #${venta.almacenId}`}</span>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h2>
            <Hash size={20} />
            Detalle de Productos ({detallesDisplay.length})
          </h2>
          
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Producto / Variante</th>
                  <th>Lote</th>
                  <th className="text-right">Cantidad</th>
                  <th className="text-right">Precio Unit.</th>
                  <th className="text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detallesDisplay.map((detalle, index) => (
                  <tr key={detalle.id || index}>
                    <td>
                      <div className="product-cell">
                        <span className="product-name">{detalle.productoNombre}</span>
                        <span className="variant-name">{detalle.varianteNombre}</span>
                      </div>
                    </td>
                    <td>
                      {detalle.loteId ? (
                        <span className="lote-badge">Lote #{detalle.loteId}</span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td className="text-right">{detalle.cantidad}</td>
                    <td className="text-right">{formatCurrency(detalle.precioUnitario)}</td>
                    <td className="text-right font-medium">
                      {formatCurrency(detalle.cantidad * detalle.precioUnitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} className="text-right font-medium">Total:</td>
                  <td className="text-right font-bold sale-total">{formatCurrency(venta.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VentaDetailPage;
