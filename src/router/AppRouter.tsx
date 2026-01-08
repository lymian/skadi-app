import type { FC, ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import AuthLayout from '../components/layout/AuthLayout';
import DashboardLayout from '../components/layout/DashboardLayout';

// Public pages
import Landing from '../pages/Landing';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

// Dashboard pages
import DashboardHome from '../pages/dashboard/home/Home';

// Products pages
import ProductosPage from '../pages/dashboard/productos/ProductosPage';
import ProductoForm from '../pages/dashboard/productos/ProductoForm';
import VariantesPage from '../pages/dashboard/productos/VariantesPage';
import VarianteForm from '../pages/dashboard/productos/VarianteForm';

// Almacenes pages
import AlmacenesPage from '../pages/dashboard/almacenes/AlmacenesPage';
import AlmacenForm from '../pages/dashboard/almacenes/AlmacenForm';

// Compras pages
import ComprasPage from '../pages/dashboard/compras/ComprasPage';
import CompraForm from '../pages/dashboard/compras/CompraForm';
import CompraDetailPage from '../pages/dashboard/compras/CompraDetailPage';

// Ventas pages
import VentasPage from '../pages/dashboard/ventas/VentasPage';
import VentaForm from '../pages/dashboard/ventas/VentaForm';
import VentaDetailPage from '../pages/dashboard/ventas/VentaDetailPage';

// Stock page
import StockPage from '../pages/dashboard/stock/StockPage';

// Kardex page
import KardexPage from '../pages/dashboard/kardex/KardexPage';

// Lotes page
import LotesPage from '../pages/dashboard/lotes/LotesPage';

// Variantes list page (standalone)
import VariantesListPage from '../pages/dashboard/variantes/VariantesListPage';

// Ajustes pages
import AjustesPage from '../pages/dashboard/ajustes/AjustesPage';
import AjusteForm from '../pages/dashboard/ajustes/AjusteForm';

// Reportes page
import ReportesPage from '../pages/dashboard/reportes/ReportesPage';

// Usuarios pages
import UsuariosPage from '../pages/dashboard/usuarios/UsuariosPage';
import UsuarioForm from '../pages/dashboard/usuarios/UsuarioForm';

// Empresa page
import EmpresaPage from '../pages/dashboard/empresa/EmpresaPage';

// Protected route
import ProtectedRoute from './ProtectedRoute';

// Public route wrapper - redirects to dashboard if already logged in
const PublicRoute: FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const AppRouter: FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public landing */}
        <Route 
          path="/" 
          element={
            <PublicRoute>
              <Landing />
            </PublicRoute>
          } 
        />

        {/* Auth routes */}
        <Route 
          element={
            <PublicRoute>
              <AuthLayout />
            </PublicRoute>
          }
        >
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected dashboard routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* Dashboard home */}
            <Route path="/dashboard" element={<DashboardHome />} />
            
            {/* Productos */}
            <Route path="/dashboard/productos" element={<ProductosPage />} />
            <Route path="/dashboard/productos/nuevo" element={<ProductoForm />} />
            <Route path="/dashboard/productos/:id/editar" element={<ProductoForm />} />
            <Route path="/dashboard/productos/:id/variantes" element={<VariantesPage />} />
            <Route path="/dashboard/productos/:id/variantes/nueva" element={<VarianteForm />} />
            <Route path="/dashboard/productos/:id/variantes/:varianteId/editar" element={<VarianteForm />} />
            
            {/* Inventario */}
            <Route path="/dashboard/variantes" element={<VariantesListPage />} />
            <Route path="/dashboard/lotes" element={<LotesPage />} />
            <Route path="/dashboard/stock" element={<StockPage />} />
            
            {/* Movimientos */}
            <Route path="/dashboard/compras" element={<ComprasPage />} />
            <Route path="/dashboard/compras/nueva" element={<CompraForm />} />
            <Route path="/dashboard/compras/:id" element={<CompraDetailPage />} />
            <Route path="/dashboard/ventas" element={<VentasPage />} />
            <Route path="/dashboard/ventas/nueva" element={<VentaForm />} />
            <Route path="/dashboard/ventas/:id" element={<VentaDetailPage />} />
            <Route path="/dashboard/ajustes" element={<AjustesPage />} />
            <Route path="/dashboard/ajustes/nuevo" element={<AjusteForm />} />
            
            {/* Kardex */}
            <Route path="/dashboard/kardex" element={<KardexPage />} />
            <Route path="/dashboard/reportes" element={<ReportesPage />} />
            
            {/* Almacenes */}
            <Route path="/dashboard/almacenes" element={<AlmacenesPage />} />
            <Route path="/dashboard/almacenes/nuevo" element={<AlmacenForm />} />
            <Route path="/dashboard/almacenes/:id/editar" element={<AlmacenForm />} />
            
            {/* Administración */}
            {/* Administración */}
            <Route path="/dashboard/usuarios" element={<UsuariosPage />} />
            <Route path="/dashboard/usuarios/nuevo" element={<UsuarioForm />} />
            <Route path="/dashboard/usuarios/:id/editar" element={<UsuarioForm />} />
            <Route path="/dashboard/empresa" element={<EmpresaPage />} />
          </Route>
        </Route>

        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
