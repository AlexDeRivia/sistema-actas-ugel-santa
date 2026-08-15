import { useState } from "react";
import { ChevronDown } from "lucide-react";

const TIPS = [
  { titulo: "Búsqueda por código modular", detalle: "Es el dato más preciso para encontrar un acta exacta. Si no lo tienes, combina Nombre de I.E. + Periodo + Grado." },
  { titulo: "Si no encuentras el acta solicitada", detalle: "Realiza la búsqueda de todas formas: el sistema la registra automáticamente para que el área de Archivo priorice su digitalización." },
  { titulo: "Confidencialidad de las notas", detalle: "Nunca imprimas o compartas el acta completa de un salón. Solo transcribe o certifica la fila del alumno solicitado." },
];

export default function GuiaRapidaCard() {
  const [abierto, setAbierto] = useState(0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <h2 className="text-sm font-semibold text-gray-700 mb-1">Guía Rápida</h2>
      <p className="text-xs text-gray-400 mb-3">Toca cada punto para ver el detalle.</p>

      <div className="space-y-1.5">
        {TIPS.map((tip, idx) => (
          <div key={idx} className="border border-gray-100 rounded-lg overflow-hidden">
            <button
              onClick={() => setAbierto(abierto === idx ? -1 : idx)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-gray-50 transition"
            >
              <span className="text-xs font-medium text-gray-700">{tip.titulo}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform shrink-0 ${abierto === idx ? "rotate-180" : ""}`} strokeWidth={2} />
            </button>
            {abierto === idx && (
              <div className="px-3 pb-3 text-xs text-gray-500 leading-relaxed">{tip.detalle}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}