import { useState, useEffect } from "react";
import type { FC } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Search,
  Plus,
  Loader2,
  Trash2,
  Edit,
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertCircle,
  X,
  AlertTriangle,
} from "lucide-react";
import { usuariosApi } from "../../../api/usuarios";
import type { UsuarioDTO } from "../../../api/usuarios";
import "./UsuariosPage.css";

// Delete Confirmation Modal
interface DeleteModalProps {
  isOpen: boolean;
  usuario: UsuarioDTO | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteModal: FC<DeleteModalProps> = ({
  isOpen,
  usuario,
  isDeleting,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen || !usuario) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel}>
          <X size={20} />
        </button>

        <div className="modal-icon modal-icon-danger">
          <AlertTriangle size={32} />
        </div>

        <h2>Eliminar Usuario</h2>
        <p>
          ¿Estás seguro que deseas eliminar el usuario{" "}
          <strong>{usuario.username}</strong>?
        </p>
        <p className="modal-warning">
          Esta acción no se puede deshacer. El usuario perderá acceso al
          sistema.
        </p>

        <div className="modal-actions">
          <button
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancelar
          </button>
          <button
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Eliminando...
              </>
            ) : (
              <>
                <Trash2 size={18} />
                Eliminar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

const UsuariosPage: FC = () => {
  const [usuarios, setUsuarios] = useState<UsuarioDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    usuario: UsuarioDTO | null;
    isDeleting: boolean;
  }>({
    isOpen: false,
    usuario: null,
    isDeleting: false,
  });

  useEffect(() => {
    loadUsuarios();
  }, []);

  // Auto-hide success message
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const loadUsuarios = async () => {
    try {
      setLoading(true);
      const data = await usuariosApi.getAll();
      setUsuarios(data);
      setError("");
    } catch (err) {
      setError("Error al cargar la lista de usuarios");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (usuario: UsuarioDTO) => {
    setDeleteModal({
      isOpen: true,
      usuario,
      isDeleting: false,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      usuario: null,
      isDeleting: false,
    });
  };

  const handleDelete = async () => {
    if (!deleteModal.usuario?.id) return;

    setDeleteModal((prev) => ({ ...prev, isDeleting: true }));

    try {
      await usuariosApi.delete(deleteModal.usuario.id);
      setUsuarios(usuarios.filter((u) => u.id !== deleteModal.usuario?.id));
      setSuccess(
        `Usuario "${deleteModal.usuario.username}" eliminado correctamente`
      );
      closeDeleteModal();
    } catch (err) {
      setError("Error al eliminar el usuario");
      closeDeleteModal();
      console.error(err);
    }
  };

  const getRoleIcon = (rol?: string) => {
    switch (rol) {
      case "admin":
        return <ShieldAlert size={24} />;
      case "operador":
        return <ShieldCheck size={24} />;
      case "consulta":
        return <Shield size={24} />;
      default:
        return <Shield size={24} />;
    }
  };

  const getRoleBadge = (rol?: string) => {
    switch (rol) {
      case "admin":
        return <span className="badge badge-admin">Administrador</span>;
      case "operador":
        return <span className="badge badge-operator">Operador</span>;
      case "consulta":
        return <span className="badge badge-readonly">Solo Lectura</span>;
      default:
        return <span className="badge badge-default">{rol || "Sin rol"}</span>;
    }
  };

  const filteredUsuarios = usuarios.filter(
    (u) =>
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.rol && u.rol.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={40} className="animate-spin" />
        <p>Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="usuarios-page">
      <div className="page-header">
        <div className="page-title">
          <Users size={28} />
          <div>
            <h1>Usuarios</h1>
            <p>Gestión de accesos y roles</p>
          </div>
        </div>
        <Link to="/dashboard/usuarios/nuevo" className="btn btn-primary">
          <Plus size={18} />
          Nuevo Usuario
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          {error}
          <button className="alert-close" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <AlertCircle size={18} />
          {success}
        </div>
      )}

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por nombre o rol..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input"
          />
        </div>
        <div className="toolbar-info">
          <span>{filteredUsuarios.length} usuarios</span>
        </div>
      </div>

      {filteredUsuarios.length === 0 ? (
        <div className="empty-state">
          <Users size={48} />
          <h3>No hay usuarios</h3>
          <p>Comienza agregando el primer usuario del sistema</p>
          <Link to="/dashboard/usuarios/nuevo" className="btn btn-primary">
            <Plus size={18} />
            Crear Usuario
          </Link>
        </div>
      ) : (
        <div className="usuarios-grid">
          {filteredUsuarios.map((usuario) => (
            <div
              key={usuario.id}
              className={`usuario-card role-${usuario.rol}`}
            >
              <div className="usuario-icon">{getRoleIcon(usuario.rol)}</div>
              <div className="usuario-info">
                <h3>{usuario.username}</h3>
                <code className="usuario-id">#{usuario.id}</code>
                {getRoleBadge(usuario.rol)}
              </div>
              <div className="usuario-actions">
                <Link
                  to={`/dashboard/usuarios/${usuario.id}/editar`}
                  className="btn btn-sm btn-ghost"
                  title="Editar"
                >
                  <Edit size={16} />
                </Link>
                <button
                  className="btn btn-sm btn-ghost btn-danger-text"
                  onClick={() => openDeleteModal(usuario)}
                  title="Eliminar"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        usuario={deleteModal.usuario}
        isDeleting={deleteModal.isDeleting}
        onConfirm={handleDelete}
        onCancel={closeDeleteModal}
      />
    </div>
  );
};

export default UsuariosPage;
