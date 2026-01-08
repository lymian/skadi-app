import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { 
  Snowflake, 
  Package, 
  BarChart3, 
  Shield, 
  Layers,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import './Landing.css';

const Landing: FC = () => {
  return (
    <div className="landing">
      {/* Background effects */}
      <div className="landing-bg">
        <div className="landing-gradient-1"></div>
        <div className="landing-gradient-2"></div>
        <div className="landing-gradient-3"></div>
        <div className="landing-grid"></div>
      </div>

      {/* Navigation */}
      <nav className="landing-nav">
        <Link to="/" className="nav-logo">
          <Snowflake size={32} strokeWidth={1.5} />
          <span>Skadi</span>
        </Link>
        <div className="nav-links">
          <Link to="/login" className="btn btn-ghost">
            Iniciar Sesión
          </Link>
          <Link to="/register" className="btn btn-primary">
            Comenzar Gratis
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-badge animate-fade-in">
          <Sparkles size={14} />
          <span>Sistema Kardex Multi-Tenant</span>
        </div>
        
        <h1 className="hero-title animate-fade-in-up">
          Gestiona tu inventario
          <br />
          <span className="gradient-text">con precisión nórdica</span>
        </h1>
        
        <p className="hero-subtitle animate-fade-in-up">
          Skadi es un sistema de inventario Kardex valorizado con costo promedio 
          ponderado (WAC) y salidas FIFO. Control total de tus productos, 
          variantes, lotes y almacenes.
        </p>
        
        <div className="hero-cta animate-fade-in-up">
          <Link to="/register" className="btn btn-primary btn-lg">
            Comenzar Ahora
            <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-secondary btn-lg">
            Ya tengo cuenta
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="features-grid">
          <div className="feature-card animate-fade-in-up">
            <div className="feature-icon">
              <Package />
            </div>
            <h3>Productos & Variantes</h3>
            <p>
              Gestiona productos con múltiples variantes (talla, color, SKU) 
              y controla el stock de cada una.
            </p>
          </div>
          
          <div className="feature-card animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <div className="feature-icon">
              <BarChart3 />
            </div>
            <h3>Kardex Valorizado</h3>
            <p>
              Seguimiento de movimientos con costo promedio ponderado (WAC) 
              y salidas automáticas por FIFO.
            </p>
          </div>
          
          <div className="feature-card animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <div className="feature-icon">
              <Layers />
            </div>
            <h3>Control de Lotes</h3>
            <p>
              Trazabilidad completa con fechas de vencimiento 
              y alertas de productos próximos a vencer.
            </p>
          </div>
          
          <div className="feature-card animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <div className="feature-icon">
              <Shield />
            </div>
            <h3>Multi-Tenant Seguro</h3>
            <p>
              Aislamiento total por empresa con roles (admin, operador, consulta) 
              y autenticación JWT.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-logo">
            <Snowflake size={24} strokeWidth={1.5} />
            <span>Skadi</span>
          </div>
          <p>© {new Date().getFullYear()} Skadi. Sistema de Inventario Kardex.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
