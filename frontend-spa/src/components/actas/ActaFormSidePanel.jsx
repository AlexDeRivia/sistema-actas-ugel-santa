import { useState, useEffect } from "react";
import { actasApi } from "../../api/endpoints/actas.api";
import { ListItemSkeleton } from "../dashboard/DashboardSkeletons";
import { BookOpen, Clock } from "lucide-react";

const TIPS = [
  { titulo: "Inicial", detalle: "Grados 3, 4 y 5 años" },
  { titulo: "Primaria", detalle: "Grados 1° al 6°" },
  { titulo: "Secundaria", detalle: "Grados 1° al 5°" },
];

export default function ActaFormSidePanel({ refreshSignal }) {
  const [recientes, setRecientes] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setCargando(true);
    actasApi.misRecientes()
      .then(({ data }) => setRecientes(data))
      .catch(() => setRecientes([]))
      .finally(() => setCargando(false));
  }, [refreshSignal]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-3.5">
          <div className="w-7 h-7 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center shrink-0">
            <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
          </div>
          <h3 className="text-sm font-semibold text-gray-800">Recordatorio de Grados</h3>
        </div>
        <div className="space-y-2.5">
          {TIPS.map((tip) => (
            <div key={tip.titulo} className="flex items-center justify-between text-xs">
              <span className="text-gray-600 font-medium">{tip.titulo}</span>
              <span className="text-gray-400">{tip.detalle}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 mt-3.5 pt-3.5">
          <p className="text-xs text-gray-500">
            <span className="font-medium text-gray-600">Modalidades:</span> EBR, EBE, EBA, EAD
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center shrink-0">
            <Clock className="w-3.5 h-3.5" strokeWidth={2} />
          </div>
          <h3 className="text-sm font-semibold text-gray-800">Tus Últimas Actas</h3>
        </div>
        <p className="text-xs text-gray-400 mb-3.5 ml-9">Verifica aquí para evitar duplicados.</p>

        {cargando ? (
          <ListItemSkeleton filas={3} />
        ) : recientes.length === 0 ? (
          <p className="text-xs text-gray-500">Aún no has indexado ninguna acta.</p>
        ) : (
          <ul className="divide-y divide-gray-50">
            {recientes.map((acta, idx) => (
              <li
                key={acta.id}
                className="py-2.5 text-xs"
                style={{ animation: `fadeSlideUp 0.3s ease-out ${idx * 0.05}s both` }}
              >
                <p className="font-medium text-gray-700">
                  <span className="font-mono">{acta.codigo_modular}</span> — {acta.nombre_ie}
                </p>
                <p className="text-gray-400 mt-0.5">
                  {acta.periodo_lectivo} · {acta.grado}° "{acta.seccion}"
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}