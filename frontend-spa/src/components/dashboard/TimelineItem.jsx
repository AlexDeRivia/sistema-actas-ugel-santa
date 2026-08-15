import AvatarInicial from "../ui/AvatarInicial";

export default function TimelineItem({ usuario, icono, iconoColor = "text-gray-400", titulo, subtitulo, fecha, esUltimo, children }) {
  return (
    <div className="flex gap-3">
      {/* Columna del ícono + línea conectora */}
      <div className="flex flex-col items-center">
        <div className={`w-7 h-7 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center ${iconoColor}`}>
          {icono}
        </div>
        {!esUltimo && <div className="w-px flex-1 bg-gray-150 my-1" />}
      </div>

      {/* Contenido */}
      <div className={`flex-1 ${esUltimo ? "pb-0" : "pb-4"}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <AvatarInicial nombre={usuario} />
            <div>
              <p className="text-sm text-gray-700">{titulo}</p>
              {subtitulo && <p className="text-xs text-gray-400 mt-0.5">{subtitulo}</p>}
            </div>
          </div>
          <span className="text-xs text-gray-400 whitespace-nowrap shrink-0">{fecha}</span>
        </div>
        {children}
      </div>
    </div>
  );
}