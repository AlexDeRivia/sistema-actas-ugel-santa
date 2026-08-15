import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "./NotificationBell";
import logoUgel from "../../assets/logo-ugel.jpg";
import { useState } from "react";
import SolicitudSoporteModal from "../soporte/SolicitudSoporteModal";
import { LifeBuoy } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mostrarSoporte, setMostrarSoporte] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <img src={logoUgel} alt="UGEL Santa" className="w-8 h-8 object-contain" />
        <div className="leading-tight">
          <p className="text-sm font-semibold text-gray-800">
            Sistema de Gestión de Actas
          </p>
          <p className="text-[11px] text-gray-400 uppercase tracking-wide">
            UGEL Santa
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user?.role !== "administrador" && (
          <button
            onClick={() => setMostrarSoporte(true)}
            className="p-2 rounded-lg hover:bg-ugel-sky-light transition text-gray-600"
            title="Solicitar Ayuda"
          >
            <LifeBuoy className="w-5 h-5" strokeWidth={2} />
          </button>
        )}
        <NotificationBell />

        <Link
          to="/mi-perfil"
          className="text-right hover:opacity-70 transition"
        >
          <p className="text-sm font-medium text-gray-800">{user?.name}</p>
          <p className="text-xs text-ugel-navy capitalize font-medium">{user?.role}</p>
        </Link>

        <button
          onClick={logout}
          className="text-sm bg-gray-50 hover:bg-red-50 hover:text-red-600 text-gray-600 px-3.5 py-1.5 rounded-lg border border-gray-200 transition"
        >
          Cerrar sesión
        </button>
      </div>
      {mostrarSoporte && (
        <SolicitudSoporteModal onClose={() => setMostrarSoporte(false)} tipoInicial="datos_personales" />
      )}
    </header>
  );
}