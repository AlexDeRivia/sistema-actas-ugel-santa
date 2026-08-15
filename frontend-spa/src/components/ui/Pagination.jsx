
export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null;

  const { current_page, last_page, total, from, to } = meta;

  const getPageNumbers = () => {
    const delta = 1; 
    const pages = [];

    for (let i = 1; i <= last_page; i++) {
      if (
        i === 1 ||
        i === last_page ||
        (i >= current_page - delta && i <= current_page + delta)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }

    return pages;
  };

  return (
    <div className="flex items-center justify-between mt-4 flex-wrap gap-3">
      <p className="text-xs text-gray-500">
        Mostrando {from}-{to} de {total} actas
      </p>

      <div className="flex items-center gap-1">
        <button
          disabled={current_page <= 1}
          onClick={() => onPageChange(current_page - 1)}
          className="text-sm px-3 py-1.5 bg-white border border-gray-300 rounded disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          ← Anterior
        </button>

        {getPageNumbers().map((page, idx) =>
          page === "..." ? (
            <span key={`dots-${idx}`} className="px-2 text-gray-400 text-sm">
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`text-sm px-3 py-1.5 rounded border ${
                page === current_page
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white border-gray-300 hover:bg-gray-50 text-gray-700"
              }`}
            >
              {page}
            </button>
          )
        )}

        <button
          disabled={current_page >= last_page}
          onClick={() => onPageChange(current_page + 1)}
          className="text-sm px-3 py-1.5 bg-white border border-gray-300 rounded disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
}