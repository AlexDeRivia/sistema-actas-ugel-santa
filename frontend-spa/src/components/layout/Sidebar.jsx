import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Home, Search, Upload, Users, ChevronsLeft, ChevronsRight } from "lucide-react";

export default function Sidebar({ colapsado, onToggle }) {
  const { user } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
      colapsado ? "justify-center" : ""
    } ${
      isActive
        ? "bg-ugel-navy text-white"
        : "text-gray-600 hover:bg-ugel-sky-light hover:text-ugel-navy"
    }`;

  return (
    <aside
      className={`bg-white border-r border-gray-200 h-screen flex flex-col transition-all duration-200 ${
        colapsado ? "w-16" : "w-56"
      }`}
    >
      <button
        onClick={onToggle}
        title={colapsado ? "Expandir menú" : "Contraer menú"}
        className={`flex items-center p-3 border-b border-gray-100 hover:bg-ugel-sky-light transition group ${
          colapsado ? "justify-center" : "justify-between"
        }`}
      >
        {!colapsado && (
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide px-1 group-hover:text-ugel-navy transition">
            Menú
          </p>
        )}
        {colapsado ? (
          <ChevronsRight className="w-4 h-4 text-gray-500 group-hover:text-ugel-navy transition shrink-0" />
        ) : (
          <ChevronsLeft className="w-4 h-4 text-gray-500 group-hover:text-ugel-navy transition shrink-0" />
        )}
      </button>

      <nav className="flex flex-col gap-1 p-2 flex-1">
        <NavLink to="/dashboard" className={linkClass} title="Inicio">
          <Home className="w-5 h-5 shrink-0" strokeWidth={2} />
          {!colapsado && <span>Inicio</span>}
        </NavLink>

        <NavLink to="/actas/buscar" className={linkClass} title="Buscar Actas">
          <Search className="w-5 h-5 shrink-0" strokeWidth={2} />
          {!colapsado && <span>Buscar Actas</span>}
        </NavLink>

        {(user?.role === "administrador" || user?.role === "operador") && (
          <NavLink to="/actas/subir" className={linkClass} title="Subir Acta">
            <Upload className="w-5 h-5 shrink-0" strokeWidth={2} />
            {!colapsado && <span>Subir Acta</span>}
          </NavLink>
        )}

        {user?.role === "administrador" && (
          <NavLink to="/usuarios" className={linkClass} title="Gestionar Usuarios">
            <Users className="w-5 h-5 shrink-0" strokeWidth={2} />
            {!colapsado && <span>Gestionar Usuarios</span>}
          </NavLink>
        )}
      </nav>
    </aside>
  );
}