export default function RadialGauge({ value, max, label, sublabel }) {
  const radio = 42;
  const circunferencia = 2 * Math.PI * radio;
  const porcentaje = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const offset = circunferencia - (porcentaje / 100) * circunferencia;

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-24 h-24 shrink-0">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radio} fill="none" stroke="#f1f5f9" strokeWidth="9" />
          <circle
            cx="50" cy="50" r={radio} fill="none"
            stroke="url(#gaugeGradient)" strokeWidth="9" strokeLinecap="round"
            strokeDasharray={circunferencia} strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.7s ease-out" }}
          />
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1B3B6F" />
              <stop offset="100%" stopColor="#4FA8D8" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-gray-800">{value}</span>
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        {sublabel && <p className="text-xs text-gray-400 mt-0.5">{sublabel}</p>}
      </div>
    </div>
  );
}