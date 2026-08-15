import { useState } from "react";
import { X } from "lucide-react";
import { soporteApi } from "../../api/endpoints/soporte.api";
import { useAlert } from "../../context/AlertContext";
import EstadoSolicitudBadge from "../dashboard/EstadoSolicitudBadge";

export default function SolicitudGestionModal({ solicitud, onClose, onActualizado }) {
  const { showAlert } = useAlert();
  const [estado, setEstado] = useState(solicitud.estado);
  const [nota, setNota] = useState(solicitud.nota_admin || "");
  const [guardando, setGuardando] = useState(false);

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      await soporteApi.actualizarEstado(solicitud.id, { estado, nota_admin: nota });
      showAlert("Solicitud actualizada correctamente.", "success");
      onActualizado();
    } catch {
      showAlert("Ocurrió un error al actualizar la solicitud.", "error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden" style={{ animation: "scaleIn 0.15s ease-out" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 text-sm">Gestionar Solicitud</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500">{solicitud.tipo_label}</span>
              <EstadoSolicitudBadge estado={solicitud.estado} />
            </div>
            <p className="text-sm text-gray-700">{solicitud.mensaje}</p>
            <p className="text-xs text-gray-400 mt-2">
              {solicitud.nombre_contacto} · {solicitud.email_contacto}
              {!solicitud.es_usuario_registrado && (
                <span className="ml-1.5 text-amber-600 font-medium">(sin sesión)</span>
              )}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Cambiar estado</label>
            <select
              value={estado} onChange={(e) => setEstado(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ugel-sky/40 focus:border-ugel-sky transition"
            >
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En Proceso</option>
              <option value="resuelto">Resuelto</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Nota interna (opcional)</label>
            <textarea
              value={nota} onChange={(e) => setNota(e.target.value)} rows={3}
              placeholder="Ej: Se restableció la contraseña el 28/07..."
              className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ugel-sky/40 focus:border-ugel-sky transition"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition">
            Cancelar
          </button>
          <button onClick={handleGuardar} disabled={guardando} className="px-4 py-2 text-sm text-white bg-ugel-navy rounded-lg hover:bg-ugel-navy-dark transition disabled:opacity-50">
            {guardando ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}