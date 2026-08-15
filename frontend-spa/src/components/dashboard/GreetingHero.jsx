import { Sun, Sunset, Moon } from "lucide-react";

function obtenerSaludo() {
  const hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return { texto: "Buenos días", Icono: Sun };
  if (hora >= 12 && hora < 19) return { texto: "Buenas tardes", Icono: Sunset };
  return { texto: "Buenas noches", Icono: Moon };
}

export default function GreetingHero({ nombre, subtitulo }) {
  const { texto, Icono } = obtenerSaludo();

  const fecha = new Date().toLocaleDateString("es-PE", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const fechaCapitalizada = fecha.charAt(0).toUpperCase() + fecha.slice(1);

  return (
    <div className="relative bg-gradient-to-br from-ugel-navy to-ugel-navy-dark rounded-xl p-6 mb-6 overflow-hidden">
      {/* Ícono decorativo grande, semitransparente — sin propósito funcional, solo estético */}
      <Icono className="absolute -right-5 -top-5 w-36 h-36 text-white/10 rotate-12" strokeWidth={1} />

      <p className="text-xs text-white/60 relative">{fechaCapitalizada}</p>
      <h1 className="text-2xl font-bold text-white mt-1 relative">
        {texto}, {nombre?.split(" ")[0]}
      </h1>
      {subtitulo && <p className="text-sm text-white/75 mt-1 relative">{subtitulo}</p>}
    </div>
  );
}