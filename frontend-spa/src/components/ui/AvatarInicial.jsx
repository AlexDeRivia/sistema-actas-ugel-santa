const COLORES_FONDO = [
  "bg-ugel-navy", "bg-ugel-sky", "bg-emerald-600", "bg-amber-600", "bg-violet-600", "bg-rose-600",
];


function colorSegunNombre(nombre) {
  const suma = nombre.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return COLORES_FONDO[suma % COLORES_FONDO.length];
}

export default function AvatarInicial({ nombre, size = "sm" }) {
  const inicial = nombre?.trim()?.charAt(0)?.toUpperCase() || "?";
  const clases = size === "sm" ? "w-7 h-7 text-xs" : "w-9 h-9 text-sm";

  return (
    <div
      className={`${clases} ${colorSegunNombre(nombre || "?")} rounded-full flex items-center justify-center text-white font-semibold shrink-0`}
    >
      {inicial}
    </div>
  );
}