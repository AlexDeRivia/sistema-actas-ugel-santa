export default function TableSkeleton({ filas = 6, columnas = 7 }) {
  return (
    <div className="animate-pulse">
      {Array.from({ length: filas }).map((_, filaIdx) => (
        <div key={filaIdx} className="flex gap-4 py-3 border-b border-gray-50 last:border-0">
          {Array.from({ length: columnas }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="h-3.5 bg-gray-100 rounded"
              style={{ width: colIdx === 0 ? "12%" : colIdx === columnas - 1 ? "8%" : `${14 + (colIdx % 3) * 4}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}