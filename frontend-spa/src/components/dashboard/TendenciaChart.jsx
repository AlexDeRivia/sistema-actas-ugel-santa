import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function TooltipPersonalizado({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 shadow-lg rounded-lg px-3.5 py-2.5">
      <p className="text-xs font-semibold text-gray-700">{label}</p>
      <p className="text-sm font-bold text-ugel-navy mt-0.5">{payload[0].value} actas</p>
    </div>
  );
}

export default function TendenciaChart({ datos }) {
  if (!datos || datos.length === 0) {
    return <p className="text-sm text-gray-500">Aún no hay datos suficientes para mostrar.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={datos}>
        <defs>
          <linearGradient id="degradadoArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4FA8D8" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#4FA8D8" stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="fecha"
          tick={{ fontSize: 10, fill: "#9ca3af" }}
          axisLine={{ stroke: "#e5e7eb" }}
          tickLine={false}
          interval={4}
        />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} width={28} />
        <Tooltip content={<TooltipPersonalizado />} />
        <Area
          type="monotone"
          dataKey="total"
          stroke="#1B3B6F"
          strokeWidth={2}
          fill="url(#degradadoArea)"
          animationDuration={600}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}