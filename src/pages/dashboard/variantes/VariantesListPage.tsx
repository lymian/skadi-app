import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import {
  Tag,
  Search,
  Loader2,
  AlertCircle,
  X,
  Package,
  Eye,
} from 'lucide-react';
import { productosApi } from '../../../api/productos';
import { variantesApi } from '../../../api/variantes';
import type { VarianteDTO } from '../../../api/variantes';
import './VariantesListPage.css';

interface VarianteWithProduct extends VarianteDTO {
  productoNombre?: string;
  productoCodigo?: string;
}

const VariantesListPage: FC = () => {
  const [variantes, setVariantes] = useState<VarianteWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadAllVariantes();
  }, []);

  const loadAllVariantes = async () => {
    try {
      setLoading(true);
      
      // Get all products first
      const productos = await productosApi.getAll();
      
      // Then get variantes for each product
      const allVariantes: VarianteWithProduct[] = [];
      
      for (const producto of productos) {
        const variantesData = await variantesApi.getByProducto(producto.id);
        variantesData.forEach(v => {
          allVariantes.push({
            ...v,
            productoNombre: producto.nombre,
            productoCodigo: producto.codigo,
          });
        });
      }
      
      setVariantes(allVariantes);
      setError('');
    } catch (err) {
      setError('Error al cargar las variantes');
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

  const filteredVariantes = variantes.filter(
    (v) =>
      v.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.productoNombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.productoCodigo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando variantes...</p>
      </div>
    );
  }

  return (
    <div className="variantes-list-page">
      <div className="page-header">
        <div className="page-title">
          <Tag size={28} />
          <div>
            <h1>Variantes</h1>
            <p>Vista consolidada de todas las variantes</p>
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

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre, SKU o producto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="toolbar-info">
          <span>{filteredVariantes.length} variantes</span>
        </div>
      </div>

      {filteredVariantes.length === 0 ? (
        <div className="empty-state">
          <Tag size={48} />
          <h3>No hay variantes</h3>
          <p>Crea productos con sus variantes para verlas aquí</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Variante</th>
                <th>SKU</th>
                <th className="text-right">Precio Compra</th>
                <th className="text-right">Precio Venta</th>
                <th className="text-right">Margen</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredVariantes.map((variante) => {
                const margen = variante.precioVenta && variante.precioCompra
                  ? ((variante.precioVenta - variante.precioCompra) / variante.precioCompra) * 100
                  : null;
                
                return (
                  <tr key={variante.id}>
                    <td>
                      <div className="producto-cell">
                        <Package size={14} />
                        <div>
                          <span className="producto-nombre">{variante.productoNombre}</span>
                          <code className="producto-codigo">{variante.productoCodigo}</code>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="variante-nombre">{variante.nombre}</span>
                    </td>
                    <td>
                      {variante.sku ? (
                        <code className="sku-badge">{variante.sku}</code>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td className="text-right">
                      <span className="precio-compra">{formatCurrency(variante.precioCompra)}</span>
                    </td>
                    <td className="text-right">
                      <span className="precio-venta">{formatCurrency(variante.precioVenta)}</span>
                    </td>
                    <td className="text-right">
                      {margen !== null ? (
                        <span className={`margen ${margen >= 20 ? 'margen-alto' : margen >= 10 ? 'margen-medio' : 'margen-bajo'}`}>
                          {margen.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link
                          to={`/dashboard/productos/${variante.productoId}/variantes`}
                          className="btn btn-sm btn-ghost"
                          title="Ver en producto"
                        >
                          <Eye size={16} />
                        </Link>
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

export default VariantesListPage;
