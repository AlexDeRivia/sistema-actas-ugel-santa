import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORES = {
  Inicial: "#4FA8D8",
  Primaria: "#1B3B6F",
  Secundaria: "#12294F",
};

function TooltipPersonalizado({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];

  return (
    <div className="bg-white border border-gray-100 shadow-lg rounded-lg px-3.5 py-2.5">
      <p className="text-xs font-semibold text-gray-700">{item.name}</p>
      <p className="text-sm font-bold" style={{ color: item.payload.fill }}>
        {item.value} actas
      </p>
    </div>
  );
}

export default function NivelDonutChart({ datos }) {
  if (!datos || datos.length === 0) {
    return <p className="text-sm text-gray-500">Aún no hay datos suficientes para mostrar.</p>;
  }

  const total = datos.reduce((acc, item) => acc + item.total, 0);

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={datos}
            dataKey="total"
            nameKey="nivel"
            innerRadius={62}
            outerRadius={90}
            paddingAngle={3}
            animationDuration={600}
          >
            {datos.map((item) => (
              <Cell key={item.nivel} fill={COLORES[item.nivel] || "#9ca3af"} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<TooltipPersonalizado />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Total centrado dentro de la dona */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <p className="text-2xl font-bold text-gray-800">{total}</p>
        <p className="text-xs text-gray-400">actas</p>
      </div>

      {/* Leyenda propia (más legible que la de Recharts por defecto) */}
      <div className="flex justify-center gap-4 mt-2">
        {datos.map((item) => (
          <div key={item.nivel} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: COLORES[item.nivel] || "#9ca3af" }}
            />
            <span className="text-xs text-gray-600">{item.nivel}</span>
          </div>
        ))}
      </div>
    </div>
  );
}