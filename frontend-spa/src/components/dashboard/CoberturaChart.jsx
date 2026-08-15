import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function TooltipPersonalizado({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-gray-100 shadow-lg rounded-lg px-3.5 py-2.5">
      <p className="text-xs font-semibold text-gray-700">Periodo {label}</p>
      <p className="text-sm font-bold text-ugel-navy mt-0.5">
        {payload[0].value} actas indexadas
      </p>
    </div>
  );
}

export default function CoberturaChart({ datos }) {
  if (!datos || datos.length === 0) {
    return <p className="text-sm text-gray-500">Aún no hay datos suficientes para mostrar.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={datos} barCategoryGap="28%">
        <defs>
          <linearGradient id="degradadoBarra" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B3B6F" stopOpacity={1} />
            <stop offset="100%" stopColor="#4FA8D8" stopOpacity={0.85} />
          </linearGradient>
        </defs>

        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="periodo_lectivo"
          tick={{ fontSize: 12, fill: "#6b7280" }}
          axisLine={{ stroke: "#e5e7eb" }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 12, fill: "#6b7280" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<TooltipPersonalizado />} cursor={{ fill: "#f8fafc" }} />
        <Bar
          dataKey="total"
          fill="url(#degradadoBarra)"
          radius={[6, 6, 0, 0]}
          name="Actas indexadas"
          animationDuration={600}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}