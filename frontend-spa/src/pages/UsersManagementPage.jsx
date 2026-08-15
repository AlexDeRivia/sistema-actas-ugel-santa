import { usersApi } from "../api/endpoints/users.api";
import { useAuth } from "../context/AuthContext";
import { useAlert } from "../context/AlertContext";
import UserFormModal from "../components/users/UserFormModal";
import Pagination from "../components/ui/Pagination";
import TableSkeleton from "../components/ui/TableSkeleton";
import AvatarInicial from "../components/ui/AvatarInicial";
import { UserPlus, Pencil, UserX, UserCheck, Users as UsersIcon } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const COLOR_BADGE_ROL = {
  administrador: "bg-ugel-navy/10 text-ugel-navy",
  operador: "bg-ugel-sky-light text-ugel-sky",
  consultor: "bg-slate-100 text-slate-600",
};

export default function UsersManagementPage() {
  const { user: usuarioActual } = useAuth();
  const { showAlert, showConfirm } = useAlert();

  const [usuarios, setUsuarios] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);

  const cargar = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await usersApi.list({ search }, page);
      setUsuarios(data.data);
      setMeta(data.meta);
    } catch (err) {
      showAlert("Error al cargar usuarios.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

 
  const debounceRef = useRef(null);
  const primerRender = useRef(true);

  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      cargar(1);
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [search]);

  const abrirCrear = () => {
    setUsuarioEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (usuario) => {
    setUsuarioEditando(usuario);
    setModalAbierto(true);
  };

  const handleSaved = () => {
    setModalAbierto(false);
    showAlert(
      usuarioEditando ? "Usuario actualizado correctamente." : "Usuario creado correctamente.",
      "success"
    );
    cargar(meta?.current_page || 1);
  };

  const handleDeactivate = (usuario) => {
    showConfirm({
      title: "Desactivar usuario",
      message: `¿Estás seguro de desactivar la cuenta de ${usuario.name}? No podrá iniciar sesión hasta que se reactive.`,
      danger: true,
      onConfirm: async () => {
        try {
          await usersApi.deactivate(usuario.id);
          showAlert("Usuario desactivado correctamente.", "success");
          cargar(meta?.current_page || 1);
        } catch (err) {
          showAlert(err.response?.data?.message || "Error al desactivar usuario.", "error");
        }
      },
    });
  };

  const handleReactivate = (usuario) => {
    showConfirm({
      title: "Reactivar usuario",
      message: `¿Deseas reactivar la cuenta de ${usuario.name}? Podrá iniciar sesión nuevamente.`,
      danger: false,
      onConfirm: async () => {
        try {
          await usersApi.reactivate(usuario.id);
          showAlert("Usuario reactivado correctamente.", "success");
          cargar(meta?.current_page || 1);
        } catch (err) {
          showAlert(err.response?.data?.message || "Error al reactivar usuario.", "error");
        }
      },
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {meta ? `${meta.total} cuentas registradas` : "Administra el acceso al sistema"}
          </p>
        </div>
        <button
          onClick={abrirCrear}
          className="bg-ugel-navy hover:bg-ugel-navy-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" strokeWidth={2} />
          Nuevo Usuario
        </button>
      </div>

      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o correo..."
          className="border border-gray-200 rounded-lg px-3.5 py-2 text-sm w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-ugel-sky/40 focus:border-ugel-sky transition"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-5">
            <TableSkeleton filas={6} columnas={5} />
          </div>
        ) : usuarios.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-3">
              <UsersIcon className="w-6 h-6 text-gray-300" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-medium text-gray-600">No se encontraron usuarios</p>
            <p className="text-xs text-gray-400 mt-1">Ajusta el término de búsqueda o crea una nueva cuenta.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Usuario</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Correo</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Rol</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Estado</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u, idx) => (
                <tr
                  key={u.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70 transition"
                  style={{ animation: `fadeSlideUp 0.3s ease-out ${idx * 0.03}s both` }}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <AvatarInicial nombre={u.name} size="md" />
                      <div>
                        <p className="text-gray-700 font-medium">{u.name}</p>
                        {u.cargo && <p className="text-xs text-gray-400">{u.cargo}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${COLOR_BADGE_ROL[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        u.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {u.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => abrirEditar(u)}
                        title="Editar"
                        className="p-2 rounded-lg text-gray-500 hover:bg-ugel-sky-light hover:text-ugel-navy transition"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={2} />
                      </button>

                      {u.id !== usuarioActual.id && (
                        u.is_active ? (
                          <button
                            onClick={() => handleDeactivate(u)}
                            title="Desactivar"
                            className="p-2 rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
                          >
                            <UserX className="w-4 h-4" strokeWidth={2} />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReactivate(u)}
                            title="Reactivar"
                            className="p-2 rounded-lg text-gray-500 hover:bg-emerald-50 hover:text-emerald-600 transition"
                          >
                            <UserCheck className="w-4 h-4" strokeWidth={2} />
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Pagination meta={meta} onPageChange={(p) => cargar(p)} />

      {modalAbierto && (
        <UserFormModal
          usuario={usuarioEditando}
          onClose={() => setModalAbierto(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}