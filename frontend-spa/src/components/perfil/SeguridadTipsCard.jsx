import { ShieldCheck } from "lucide-react";

const TIPS = [
  "Nunca compartas tu contraseña, ni siquiera con otro compañero del área.",
  "Cierra sesión si usas una computadora compartida en la oficina.",
  "Cambia tu contraseña periódicamente, especialmente si sospechas que alguien más la conoce.",
];

export default function SeguridadTipsCard() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center gap-2.5 mb-3.5">
        <div className="w-7 h-7 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
        </div>
        <h3 className="text-sm font-semibold text-gray-800">Buenas Prácticas</h3>
      </div>
      <ul className="space-y-2.5">
        {TIPS.map((tip, idx) => (
          <li key={idx} className="flex gap-2 text-xs text-gray-500">
            <span className="text-ugel-sky font-bold shrink-0">•</span>
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}