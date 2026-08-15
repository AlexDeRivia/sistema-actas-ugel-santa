import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function KpiCard({ label, value, icon, trend, hint }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
        </div>

        {icon && (
          <div className="w-10 h-10 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 mt-3">
          {trend.direccion === "up" && <TrendingUp className="w-3.5 h-3.5 text-green-600" strokeWidth={2.5} />}
          {trend.direccion === "down" && <TrendingDown className="w-3.5 h-3.5 text-red-500" strokeWidth={2.5} />}
          {trend.direccion === "neutral" && <Minus className="w-3.5 h-3.5 text-gray-400" strokeWidth={2.5} />}

          <span className={`text-xs font-semibold ${
            trend.direccion === "up" ? "text-green-600" : trend.direccion === "down" ? "text-red-500" : "text-gray-400"
          }`}>
            {trend.porcentaje}%
          </span>
          <span className="text-xs text-gray-400">vs. mes anterior</span>
        </div>
      )}

      {hint && !trend && (
        <p className="text-xs text-gray-400 mt-3">{hint}</p>
      )}
    </div>
  );
}