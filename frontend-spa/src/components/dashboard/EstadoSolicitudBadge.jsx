const ESTILOS = {
  pendiente: "bg-amber-50 text-amber-700",
  en_proceso: "bg-ugel-sky-light text-ugel-navy",
  resuelto: "bg-emerald-50 text-emerald-700",
};
const ETIQUETAS = { pendiente: "Pendiente", en_proceso: "En Proceso", resuelto: "Resuelto" };

export default function EstadoSolicitudBadge({ estado }) {
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ESTILOS[estado]}`}>
      {ETIQUETAS[estado]}
    </span>
  );
}