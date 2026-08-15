import { useNavigate } from "react-router-dom";
import { History } from "lucide-react";

export default function AccesosRecientesGrid({ items }) {
  const navigate = useNavigate();

  const irABusqueda = (item) => {
    navigate("/actas/buscar", { state: { filtrosIniciales: { codigo_modular: item.codigo_modular } } });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 h-full">
      <div className="flex items-center gap-2.5 mb-1">
        <div className="w-7 h-7 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center shrink-0">
          <History className="w-3.5 h-3.5" strokeWidth={2} />
        </div>
        <h3 className="text-sm font-semibold text-gray-800">Accesos Recientes</h3>
      </div>
      <p className="text-xs text-gray-400 mb-4 ml-9">Retoma una consulta anterior con un clic.</p>

      {items.length === 0 ? (
        <p className="text-xs text-gray-500">Aún no has consultado ninguna acta.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={() => irABusqueda(item)}
              className="text-left bg-gray-50 hover:bg-ugel-sky-light border border-gray-100 hover:border-ugel-sky rounded-lg p-3.5 transition group"
            >
              <p className="font-mono text-[11px] text-gray-400">{item.codigo_modular}</p>
              <p className="text-sm text-gray-700 font-medium mt-1 truncate group-hover:text-ugel-navy transition">
                {item.nombre_ie}
              </p>
              <p className="text-xs text-gray-400 mt-1">{item.periodo_lectivo} · Consultado el {item.fecha}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}