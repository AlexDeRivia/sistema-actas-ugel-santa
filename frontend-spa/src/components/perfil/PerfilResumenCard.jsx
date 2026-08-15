import AvatarInicial from "../ui/AvatarInicial";

const ETIQUETAS_ROL = {
  administrador: "Administrador",
  operador: "Operador",
  consultor: "Consultor",
};

export default function PerfilResumenCard({ nombre, rol, cargo, miembroDesde }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center text-center">
      <div className="scale-[2.2] mb-5">
        <AvatarInicial nombre={nombre} size="md" />
      </div>

      <p className="text-sm font-semibold text-gray-800">{nombre}</p>

      <span className="inline-block mt-2 text-xs font-medium px-2.5 py-1 rounded-full bg-ugel-navy/10 text-ugel-navy capitalize">
        {ETIQUETAS_ROL[rol] || rol}
      </span>

      {cargo && <p className="text-xs text-gray-500 mt-2">{cargo}</p>}

      <div className="border-t border-gray-100 w-full mt-5 pt-4">
        <p className="text-xs text-gray-400">Miembro desde</p>
        <p className="text-sm font-medium text-gray-700 mt-0.5">{miembroDesde}</p>
      </div>
    </div>
  );
}