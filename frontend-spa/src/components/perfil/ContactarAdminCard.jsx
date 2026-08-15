import { Info } from "lucide-react";

export default function ContactarAdminCard() {
  return (
    <div className="bg-ugel-sky-light border border-blue-100 rounded-xl p-5">
      <div className="flex items-center gap-2.5 mb-2">
        <Info className="w-4 h-4 text-ugel-navy shrink-0" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-ugel-navy">¿Necesitas actualizar tus datos?</h3>
      </div>
      <p className="text-xs text-gray-600 leading-relaxed">
        Tu nombre, correo, DNI, teléfono y cargo son gestionados por el Administrador del sistema.
        Solicítale la actualización directamente si algún dato cambió.
      </p>
    </div>
  );
}