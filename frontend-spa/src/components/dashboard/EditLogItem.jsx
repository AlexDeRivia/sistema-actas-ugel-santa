import { useState } from "react";
import { FileEdit, ChevronDown } from "lucide-react";
import AvatarInicial from "../ui/AvatarInicial";

const ETIQUETAS_CAMPOS = {
  codigo_modular: "Código Modular",
  nombre_ie: "Institución",
  periodo_lectivo: "Periodo",
  nivel_educativo: "Nivel",
  modalidad: "Modalidad",
  grado: "Grado",
  seccion: "Sección",
};

const ETIQUETAS_ACCION = {
  metadatos: "editó los datos",
  archivo: "reemplazó el archivo PDF",
  metadatos_y_archivo: "editó los datos y reemplazó el archivo",
};

export default function EditLogItem({ log, esUltimo }) {
  const [expandido, setExpandido] = useState(false);
  const tieneDetalleCampos = Object.keys(log.cambios).length > 0;

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-7 h-7 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-blue-500">
          <FileEdit className="w-3.5 h-3.5" strokeWidth={2} />
        </div>
        {!esUltimo && <div className="w-px flex-1 bg-gray-150 my-1" />}
      </div>

      <div className={`flex-1 ${esUltimo ? "pb-0" : "pb-4"}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <AvatarInicial nombre={log.usuario} />
            <div>
              <p className="text-sm text-gray-700">
                <span className="font-medium">{log.usuario}</span> {ETIQUETAS_ACCION[log.accion]}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{log.acta}</p>
            </div>
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">{log.fecha}</span>
        </div>

        {tieneDetalleCampos && (
          <button
            onClick={() => setExpandido(!expandido)}
            className="flex items-center gap-1 text-xs text-ugel-navy hover:underline font-medium mt-1.5"
          >
            <ChevronDown className={`w-3 h-3 transition-transform ${expandido ? "rotate-180" : ""}`} strokeWidth={2.5} />
            {expandido ? "Ocultar detalle" : "Ver más"}
          </button>
        )}

        {expandido && (
          <div className="mt-2 bg-gray-50 rounded-md p-3 space-y-1.5">
            {Object.entries(log.cambios).map(([campo, valores]) => (
              <div key={campo} className="text-xs">
                <span className="font-medium text-gray-600">{ETIQUETAS_CAMPOS[campo] || campo}:</span>{" "}
                <span className="text-red-500 line-through">{valores.anterior}</span>{" "}
                <span className="text-gray-400">→</span>{" "}
                <span className="text-green-600 font-medium">{valores.nuevo}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}