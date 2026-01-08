import type { FC } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Snowflake,
  LayoutDashboard,
  Package,
  Layers,
  Box,
  Warehouse,
  ShoppingCart,
  TrendingUp,
  ClipboardList,
  FileText,
  Users,
  Building2,
  BarChart3,
} from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';
import type { Module } from '../../hooks/usePermissions';
import './Sidebar.css';

interface SidebarProps {
  collapsed: boolean;
}

interface NavItem {
  to: string;
  icon: FC<{ size?: number }>;
  label: string;
  module?: Module; // Optional module for permission check
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'Principal',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ],
  },
  {
    title: 'Inventario',
    items: [
      { to: '/dashboard/productos', icon: Package, label: 'Productos', module: 'productos' },
      { to: '/dashboard/variantes', icon: Layers, label: 'Variantes', module: 'variantes' },
      { to: '/dashboard/lotes', icon: Box, label: 'Lotes', module: 'lotes' },
      { to: '/dashboard/stock', icon: Warehouse, label: 'Stock', module: 'stock' },
    ],
  },
  {
    title: 'Movimientos',
    items: [
      { to: '/dashboard/compras', icon: ShoppingCart, label: 'Compras', module: 'compras' },
      { to: '/dashboard/ventas', icon: TrendingUp, label: 'Ventas', module: 'ventas' },
      { to: '/dashboard/ajustes', icon: ClipboardList, label: 'Ajustes', module: 'ajustes' },
    ],
  },
  {
    title: 'Kardex',
    items: [
      { to: '/dashboard/kardex', icon: FileText, label: 'Movimientos', module: 'kardex' },
      { to: '/dashboard/reportes', icon: BarChart3, label: 'Reportes', module: 'reportes' },
    ],
  },
  {
    title: 'Almacenes',
    items: [
      { to: '/dashboard/almacenes', icon: Warehouse, label: 'Almacenes', module: 'almacenes' },
    ],
  },
  {
    title: 'Administración',
    items: [
      { to: '/dashboard/usuarios', icon: Users, label: 'Usuarios', module: 'usuarios' },
      { to: '/dashboard/empresa', icon: Building2, label: 'Empresa', module: 'empresa' },
    ],
  },
];

const Sidebar: FC<SidebarProps> = ({ collapsed }) => {
  const location = useLocation();
  const { canView } = usePermissions();

  const isActive = (path: string): boolean => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  // Filter items based on permissions
  const getFilteredSections = () => {
    return navSections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => {
          // If no module specified, always show (e.g., Dashboard)
          if (!item.module) return true;
          // Check if user can view this module
          return canView(item.module);
        }),
      }))
      .filter((section) => section.items.length > 0); // Remove empty sections
  };

  const filteredSections = getFilteredSections();

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <Snowflake size={28} strokeWidth={1.5} className="sidebar-logo-icon" />
        {!collapsed && <span className="sidebar-logo-text">Skadi</span>}
      </div>

      <nav className="sidebar-nav">
        {filteredSections.map((section) => (
          <div key={section.title} className="nav-section">
            {!collapsed && <h4 className="nav-section-title">{section.title}</h4>}
            <ul className="nav-list">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={`nav-link ${isActive(item.to) ? 'active' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={20} />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
