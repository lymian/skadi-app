import type { FC } from 'react';
import { Menu, LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState, useRef, useEffect } from 'react';
import './Topbar.css';

interface TopbarProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

const Topbar: FC<TopbarProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="btn btn-icon btn-ghost" onClick={onToggleSidebar}>
          <Menu size={20} />
        </button>
        <div className="topbar-title">
          <span className="empresa-name">{user?.empresaNombre}</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="user-menu" ref={menuRef}>
          <button 
            className="user-menu-trigger"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <div className="user-avatar">
              <User size={18} />
            </div>
            <div className="user-info">
              <span className="user-name">{user?.username}</span>
              <span className="user-role">{user?.rol}</span>
            </div>
            <ChevronDown size={16} className={`chevron ${menuOpen ? 'open' : ''}`} />
          </button>

          {menuOpen && (
            <div className="user-menu-dropdown">
              <div className="dropdown-header">
                <span className="dropdown-empresa">{user?.empresaNombre}</span>
                <span className="dropdown-user">{user?.username}</span>
              </div>
              <div className="dropdown-divider"></div>
              <button className="dropdown-item" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
