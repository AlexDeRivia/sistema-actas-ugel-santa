export function KpiCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="h-3 w-24 bg-gray-100 rounded" />
          <div className="h-6 w-16 bg-gray-200 rounded" />
        </div>
        <div className="w-10 h-10 rounded-lg bg-gray-100 shrink-0" />
      </div>
      <div className="h-3 w-20 bg-gray-100 rounded mt-3" />
    </div>
  );
}

export function ChartSkeleton({ height = 280 }) {
  return (
    <div className="animate-pulse flex items-end gap-3 px-2" style={{ height }}>
      {[45, 70, 55, 85, 60, 40, 75].map((alto, idx) => (
        <div key={idx} className="flex-1 bg-gray-100 rounded-t-lg" style={{ height: `${alto}%` }} />
      ))}
    </div>
  );
}

export function ListItemSkeleton({ filas = 4 }) {
  return (
    <div className="animate-pulse space-y-4">
      {Array.from({ length: filas }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-full bg-gray-100 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 bg-gray-100 rounded" style={{ width: `${55 + (idx % 3) * 10}%` }} />
            <div className="h-2.5 bg-gray-50 rounded w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}