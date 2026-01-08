import { useAuth } from '../context/AuthContext';

export type Role = 'admin' | 'operador' | 'consulta';

export type Module = 
  | 'usuarios'
  | 'empresa'
  | 'almacenes'
  | 'productos'
  | 'variantes'
  | 'lotes'
  | 'compras'
  | 'ventas'
  | 'ajustes'
  | 'stock'
  | 'kardex'
  | 'reportes';

// Permissions matrix based on backend specification
type PermissionMatrix = {
  [key in Module]: {
    view: Role[];
    create: Role[];
    edit: Role[];
    delete: Role[];
  };
};

const PERMISSIONS: PermissionMatrix = {
  usuarios: {
    view: ['admin'],
    create: ['admin'],
    edit: ['admin'],
    delete: ['admin'],
  },
  empresa: {
    view: ['admin', 'operador', 'consulta'],
    create: [],
    edit: ['admin'],
    delete: [],
  },
  almacenes: {
    view: ['admin', 'operador', 'consulta'],
    create: ['admin', 'operador'],
    edit: ['admin', 'operador'],
    delete: ['admin'],
  },
  productos: {
    view: ['admin', 'operador', 'consulta'],
    create: ['admin', 'operador'],
    edit: ['admin', 'operador'],
    delete: ['admin'],
  },
  variantes: {
    view: ['admin', 'operador', 'consulta'],
    create: ['admin', 'operador'],
    edit: ['admin', 'operador'],
    delete: ['admin'],
  },
  lotes: {
    view: ['admin', 'operador', 'consulta'],
    create: ['admin', 'operador'],
    edit: ['admin', 'operador'],
    delete: ['admin'],
  },
  compras: {
    view: ['admin', 'operador', 'consulta'],
    create: ['admin', 'operador'],
    edit: [],
    delete: [],
  },
  ventas: {
    view: ['admin', 'operador', 'consulta'],
    create: ['admin', 'operador'],
    edit: [],
    delete: [],
  },
  ajustes: {
    view: ['admin', 'operador', 'consulta'],
    create: ['admin', 'operador'],
    edit: [],
    delete: [],
  },
  stock: {
    view: ['admin', 'operador', 'consulta'],
    create: [],
    edit: [],
    delete: [],
  },
  kardex: {
    view: ['admin', 'operador', 'consulta'],
    create: [],
    edit: [],
    delete: [],
  },
  reportes: {
    view: ['admin', 'operador', 'consulta'],
    create: [],
    edit: [],
    delete: [],
  },
};

export const usePermissions = () => {
  const { user } = useAuth();
  const role = user?.rol || 'consulta';

  const canView = (module: Module): boolean => {
    return PERMISSIONS[module].view.includes(role);
  };

  const canCreate = (module: Module): boolean => {
    return PERMISSIONS[module].create.includes(role);
  };

  const canEdit = (module: Module): boolean => {
    return PERMISSIONS[module].edit.includes(role);
  };

  const canDelete = (module: Module): boolean => {
    return PERMISSIONS[module].delete.includes(role);
  };

  const isAdmin = (): boolean => role === 'admin';
  const isOperador = (): boolean => role === 'operador';
  const isConsulta = (): boolean => role === 'consulta';

  return {
    role,
    canView,
    canCreate,
    canEdit,
    canDelete,
    isAdmin,
    isOperador,
    isConsulta,
  };
};
