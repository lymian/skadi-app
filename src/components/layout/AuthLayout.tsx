import type { FC } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Snowflake } from 'lucide-react';
import './AuthLayout.css';

const AuthLayout: FC = () => {
  return (
    <div className="auth-layout">
      <div className="auth-background">
        <div className="auth-gradient-1"></div>
        <div className="auth-gradient-2"></div>
        <div className="auth-grid"></div>
      </div>
      
      <div className="auth-container">
        <Link to="/" className="auth-logo">
          <Snowflake size={40} strokeWidth={1.5} />
          <span className="logo-text">Skadi</span>
        </Link>
        
        <div className="auth-card animate-fade-in-up">
          <Outlet />
        </div>
        
        <p className="auth-footer">
          © {new Date().getFullYear()} Skadi. Sistema de Inventario Kardex.
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
