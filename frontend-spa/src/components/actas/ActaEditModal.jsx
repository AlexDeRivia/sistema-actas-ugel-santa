import { useForm } from "react-hook-form";
import { useState } from "react";
import { actasApi } from "../../api/endpoints/actas.api";
import { useAlert } from "../../context/AlertContext";
import { gradosValidosPara } from "../../utils/gradosValidos";
import { X, FileEdit, Upload, FileCheck } from "lucide-react";

const NIVELES = ["Inicial", "Primaria", "Secundaria"];
const SECCIONES = ["A", "B", "C", "D", "E", "F"];
const MODALIDADES = [
  { value: "EBR", label: "EBR — Educación Básica Regular" },
  { value: "EBE", label: "EBE — Educación Básica Especial" },
  { value: "EBA", label: "EBA — Educación Básica Alternativa" },
  { value: "EAD", label: "EAD — Educación a Distancia" },
];

export default function ActaEditModal({ acta, onClose, onSaved }) {
  const { showAlert } = useAlert();
  const {
    register, handleSubmit, watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      codigo_modular: acta.codigo_modular,
      nombre_ie: acta.nombre_ie,
      periodo_lectivo: acta.periodo_lectivo,
      nivel_educativo: acta.nivel_educativo,
      modalidad: acta.modalidad,
      grado: acta.grado,
      seccion: acta.seccion,
    },
  });

  const [archivo, setArchivo] = useState(null);
  const nivelSeleccionado = watch("nivel_educativo");
  const modalidadSeleccionada = watch("modalidad");

  const onSubmit = async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => formData.append(key, value));
    if (archivo) formData.append("archivo_pdf", archivo);

    try {
      const response = await actasApi.update(acta.id, formData);
      showAlert(response.data.message, "success", "Acta Actualizada");
      onSaved();
    } catch (err) {
      if (err.response?.status === 422) {
        const errores = err.response.data.errors;
        const primerError = errores ? Object.values(errores)[0][0] : err.response.data.message;
        showAlert(primerError, "error", "No se pudo actualizar");
      } else {
        showAlert("Ocurrió un error al actualizar el acta.", "error");
      }
    }
  };

  const claseInput = (tieneError) =>
    `w-full border rounded-lg px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 transition ${
      tieneError
        ? "border-red-300 focus:ring-red-200 focus:border-red-400"
        : "border-gray-200 focus:ring-ugel-sky/40 focus:border-ugel-sky"
    }`;
  const claseLabel = "block text-xs font-medium text-gray-600 mb-1.5";

  return (
    <div className="fixed inset-0 bg-gray-900/40 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        style={{ animation: "scaleIn 0.15s ease-out" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center">
              <FileEdit className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 text-sm">Editar Acta</h3>
              <p className="text-xs text-gray-400 font-mono">{acta.codigo_modular}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={claseLabel}>Nombre de la I.E.</label>
              <input {...register("nombre_ie", { required: "Este campo es obligatorio" })} className={claseInput(errors.nombre_ie)} />
              {errors.nombre_ie && <p className="text-red-500 text-xs mt-1">{errors.nombre_ie.message}</p>}
            </div>

            <div>
              <label className={claseLabel}>Código Modular</label>
              <input
                {...register("codigo_modular", {
                  required: "Requerido",
                  pattern: { value: /^[0-9]{6,7}$/, message: "6 o 7 dígitos numéricos" },
                })}
                className={`${claseInput(errors.codigo_modular)} font-mono`}
              />
              {errors.codigo_modular && <p className="text-red-500 text-xs mt-1">{errors.codigo_modular.message}</p>}
            </div>

            <div>
              <label className={claseLabel}>Periodo Lectivo</label>
              <input type="number" {...register("periodo_lectivo", { required: "Requerido" })} className={`${claseInput()} font-mono`} />
            </div>

            <div>
              <label className={claseLabel}>Nivel Educativo</label>
              <select {...register("nivel_educativo", { required: "Requerido" })} className={claseInput()}>
                {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            <div>
              <label className={claseLabel}>Modalidad</label>
              <select {...register("modalidad", { required: "Requerido" })} className={claseInput()}>
                {MODALIDADES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={claseLabel}>Grado</label>
                <select {...register("grado", { required: "Requerido" })} className={claseInput()}>
                  {gradosValidosPara(nivelSeleccionado, modalidadSeleccionada).map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={claseLabel}>Sección</label>
                <select {...register("seccion", { required: "Requerido" })} className={claseInput()}>
                  {SECCIONES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          {nivelSeleccionado === "Inicial" && modalidadSeleccionada === "EBA" && (
            <p className="text-amber-600 text-xs mt-2 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              La modalidad EBA no aplica para el nivel Inicial. Selecciona Primaria o Secundaria.
            </p>
          )}

          <div className="mt-5 pt-5 border-t border-gray-100">
            <label className={claseLabel}>
              Reemplazar Archivo PDF <span className="text-gray-400 font-normal">(opcional)</span>
            </label>

            <label
              htmlFor="archivo-reemplazo"
              className="flex items-center gap-3 border border-dashed border-gray-300 rounded-lg px-4 py-3 cursor-pointer hover:border-ugel-sky hover:bg-ugel-sky-light/40 transition"
            >
              <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                {archivo
                  ? <FileCheck className="w-4 h-4 text-emerald-600" strokeWidth={2} />
                  : <Upload className="w-4 h-4 text-gray-400" strokeWidth={2} />
                }
              </div>
              <div className="min-w-0">
                <p className="text-sm text-gray-700 truncate">
                  {archivo ? archivo.name : "Sin cambios — se conserva el archivo actual"}
                </p>
                <p className="text-xs text-gray-400">Haz clic para seleccionar un nuevo PDF</p>
              </div>
              <input
                id="archivo-reemplazo"
                type="file"
                accept="application/pdf"
                onChange={(e) => setArchivo(e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
            <button
              type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
            >
              Cancelar
            </button>
            <button
              type="submit" disabled={isSubmitting}
              className="px-4 py-2 text-sm text-white bg-ugel-navy rounded-lg hover:bg-ugel-navy-dark transition disabled:opacity-50"
            >
              {isSubmitting ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}