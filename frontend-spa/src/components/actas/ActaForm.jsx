import { useForm } from "react-hook-form";
import { useState, useEffect, useRef } from "react";
import { actasApi } from "../../api/endpoints/actas.api";
import { useAlert } from "../../context/AlertContext";
import { gradosValidosPara } from "../../utils/gradosValidos";
import { Upload, FileCheck, Building2, Sparkles } from "lucide-react";

const NIVELES = ["Inicial", "Primaria", "Secundaria"];
const SECCIONES = ["A", "B", "C", "D", "E", "F"];
const MODALIDADES = [
  { value: "EBR", label: "EBR — Educación Básica Regular" },
  { value: "EBE", label: "EBE — Educación Básica Especial" },
  { value: "EBA", label: "EBA — Educación Básica Alternativa" },
  { value: "EAD", label: "EAD — Educación a Distancia" },
];

const VALORES_POR_DEFECTO = {
  nombre_ie: "",
  codigo_modular: "",
  periodo_lectivo: new Date().getFullYear(),
  nivel_educativo: "",
  modalidad: "EBR",
  grado: "",
  seccion: "",
};

export default function ActaForm({ onIndexado, valoresIniciales = {} }) {
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { ...VALORES_POR_DEFECTO, ...valoresIniciales },
  });

  const [sugerencias, setSugerencias] = useState([]);
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
  const [advertenciaDuplicado, setAdvertenciaDuplicado] = useState("");
  const [archivo, setArchivo] = useState(null);

  const debounceRef = useRef(null);
  const omitirProximaBusqueda = useRef(false);
  const fileInputRef = useRef(null);

  const nivelSeleccionado = watch("nivel_educativo");
  const modalidadSeleccionada = watch("modalidad");
  const nombreIeValue = watch("nombre_ie");
  const codigoModular = watch("codigo_modular");
  const periodoLectivo = watch("periodo_lectivo");
  const grado = watch("grado");
  const seccion = watch("seccion");
  const [extrayendo, setExtrayendo] = useState(false);
  const [camposDetectados, setCamposDetectados] = useState([]);
  const { showAlert } = useAlert();

  useEffect(() => {
    if (omitirProximaBusqueda.current) {
      omitirProximaBusqueda.current = false;
      return;
    }
    if (!nombreIeValue || nombreIeValue.length < 2) {
      setSugerencias([]);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await actasApi.buscarInstituciones(nombreIeValue);
        setSugerencias(data);
        setMostrarSugerencias(true);
      } catch {
        setSugerencias([]);
      }
    }, 350);
  }, [nombreIeValue]);

  const seleccionarSugerencia = (item) => {
    omitirProximaBusqueda.current = true;
    setValue("nombre_ie", item.nombre_ie);
    setMostrarSugerencias(false);
    setSugerencias([]);
  };

  useEffect(() => {
    if (!codigoModular || !periodoLectivo || !grado || !seccion) {
      setAdvertenciaDuplicado("");
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await actasApi.search({
          codigo_modular: codigoModular, periodo_lectivo: periodoLectivo, grado, seccion,
        });
        setAdvertenciaDuplicado(
          data.meta.total > 0
            ? "Ya existe una acta indexada con este código modular, periodo, grado y sección."
            : ""
        );
      } catch {
        // silencioso
      }
    }, 500);
  }, [codigoModular, periodoLectivo, grado, seccion]);

  const handleAutocompletar = async () => {
    if (!archivo) {
      showAlert("Primero selecciona el archivo PDF para poder autocompletar.", "warning");
      return;
    }

    setExtrayendo(true);
    setCamposDetectados([]);

    try {
      const { data } = await actasApi.extraerDatos(archivo);
      const { datos } = data;

      const etiquetas = {
        nombre_ie: "Nombre de la I.E.", codigo_modular: "Código Modular",
        periodo_lectivo: "Periodo Lectivo", nivel_educativo: "Nivel Educativo",
        modalidad: "Modalidad", grado: "Grado", seccion: "Sección",
      };

      const detectados = [];
      Object.entries(datos).forEach(([campo, valor]) => {
        if (valor !== null && valor !== "") {
          setValue(campo, valor);
          detectados.push(etiquetas[campo]);
        }
      });

      setCamposDetectados(detectados);

      if (detectados.length === 0) {
        showAlert(
          "No se pudo detectar información en este PDF (probablemente es un documento escaneado). Completa los datos manualmente.",
          "info", "Sin datos detectados"
        );
      } else {
        showAlert(`Se detectaron ${detectados.length} campo(s). Revisa que todo esté correcto antes de indexar.`, "success", "Datos Autocompletados");
      }
    } catch (err) {
      showAlert("Ocurrió un error al leer el PDF.", "error");
    } finally {
      setExtrayendo(false);
    }
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => formData.append(key, value));
    formData.append("archivo_pdf", archivo);

    try {
      const response = await actasApi.store(formData);
      showAlert(response.data.message, "success", "Acta Indexada");

      reset({ ...VALORES_POR_DEFECTO, periodo_lectivo: new Date().getFullYear() });
      setArchivo(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSugerencias([]);
      setMostrarSugerencias(false);
      setAdvertenciaDuplicado("");
      setCamposDetectados([]);

      onIndexado?.();
    } catch (err) {
      if (err.response?.status === 422) {
        const errores = err.response.data.errors;
        const primerError = errores ? Object.values(errores)[0][0] : err.response.data.message;
        showAlert(primerError, "error", "No se pudo indexar");
      } else {
        showAlert("Ocurrió un error al subir el acta. Intente nuevamente.", "error");
      }
    }
  };

  const claseInput = (tieneError) =>
    `w-full border rounded-lg px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
      tieneError
        ? "border-red-300 focus:ring-red-200 focus:border-red-400"
        : "border-gray-200 focus:ring-ugel-sky/40 focus:border-ugel-sky"
    }`;
  const claseLabel = "block text-xs font-medium text-gray-600 mb-1.5";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 relative">
      <h2 className="text-base font-semibold text-gray-800 mb-1">Indexar Nueva Acta</h2>

      {Object.keys(valoresIniciales).length > 0 && (
        <p className="text-xs text-ugel-sky mb-4">
          Datos precargados desde una solicitud pendiente. Verifica antes de guardar.
        </p>
      )}

      {advertenciaDuplicado && (
        <div className="bg-amber-50 text-amber-700 text-sm px-3.5 py-2.5 rounded-lg mb-5 border border-amber-100">
          ⚠️ {advertenciaDuplicado}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="relative">
          <label className={claseLabel}>Nombre de la I.E.</label>
          <input
            {...register("nombre_ie", { required: "Este campo es obligatorio" })}
            autoComplete="off"
            onFocus={() => sugerencias.length > 0 && setMostrarSugerencias(true)}
            onBlur={() => setTimeout(() => setMostrarSugerencias(false), 150)}
            className={claseInput(errors.nombre_ie)}
          />
          {errors.nombre_ie && <p className="text-red-500 text-xs mt-1">{errors.nombre_ie.message}</p>}

          {mostrarSugerencias && sugerencias.length > 0 && (
            <ul className="absolute z-10 bg-white border border-gray-100 shadow-lg rounded-lg w-full mt-1.5 max-h-48 overflow-auto py-1">
              {sugerencias.map((item, idx) => (
                <li
                  key={idx}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => seleccionarSugerencia(item)}
                  className="px-3.5 py-2 text-sm hover:bg-ugel-sky-light hover:text-ugel-navy cursor-pointer flex items-center gap-2 transition"
                >
                  <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0" strokeWidth={2} />
                  {item.nombre_ie}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label className={claseLabel}>Código Modular</label>
          <input
            {...register("codigo_modular", {
              required: "Este campo es obligatorio",
              pattern: { value: /^[0-9]{6,7}$/, message: "Debe tener 6 o 7 dígitos numéricos" },
            })}
            className={`${claseInput(errors.codigo_modular)} font-mono`}
          />
          {errors.codigo_modular && <p className="text-red-500 text-xs mt-1">{errors.codigo_modular.message}</p>}
        </div>

        <div>
          <label className={claseLabel}>Periodo Lectivo</label>
          <input
            type="number"
            {...register("periodo_lectivo", { required: "Este campo es obligatorio" })}
            className={`${claseInput(errors.periodo_lectivo)} font-mono`}
          />
          {errors.periodo_lectivo && <p className="text-red-500 text-xs mt-1">{errors.periodo_lectivo.message}</p>}
        </div>

        <div>
          <label className={claseLabel}>Nivel Educativo</label>
          <select
            {...register("nivel_educativo", { required: "Seleccione un nivel" })}
            onChange={(e) => { setValue("nivel_educativo", e.target.value); setValue("grado", ""); }}
            className={claseInput(errors.nivel_educativo)}
          >
            <option value="">-- Seleccione --</option>
            {NIVELES.map((nivel) => <option key={nivel} value={nivel}>{nivel}</option>)}
          </select>
          {errors.nivel_educativo && <p className="text-red-500 text-xs mt-1">{errors.nivel_educativo.message}</p>}
        </div>

        <div>
          <label className={claseLabel}>Modalidad</label>
          <select
            {...register("modalidad", { required: "Seleccione una modalidad" })}
            onChange={(e) => { setValue("modalidad", e.target.value); setValue("grado", ""); }}
            className={claseInput()}
          >
            {MODALIDADES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={claseLabel}>Grado</label>
            <select
              {...register("grado", { required: "Requerido" })}
              disabled={!nivelSeleccionado}
              className={`${claseInput()} disabled:bg-gray-50 disabled:text-gray-400`}
            >
              <option value="">-- Grado --</option>
              {gradosValidosPara(nivelSeleccionado, modalidadSeleccionada).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={claseLabel}>Sección</label>
            <select {...register("seccion", { required: "Requerido" })} className={claseInput()}>
              <option value="">-- Sección --</option>
              {SECCIONES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {nivelSeleccionado === "Inicial" && modalidadSeleccionada === "EBA" && (
        <p className="bg-amber-50 text-amber-700 text-xs mt-3 px-3.5 py-2.5 rounded-lg border border-amber-100">
          La modalidad EBA no aplica para el nivel Inicial. Selecciona Primaria o Secundaria.
        </p>
      )}

      <div className="mt-5 pt-5 border-t border-gray-100">
        <label className={claseLabel}>Archivo PDF del Acta</label>

        <label
          htmlFor="archivo-pdf-nuevo"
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
              {archivo ? archivo.name : "Seleccionar archivo PDF"}
            </p>
            <p className="text-xs text-gray-400">Máximo 10MB</p>
          </div>
          <input
            id="archivo-pdf-nuevo"
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => setArchivo(e.target.files[0])}
            className="hidden"
          />
        </label>

        <div className="mt-2.5 flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleAutocompletar}
            disabled={extrayendo || !archivo}
            className="text-xs bg-violet-50 hover:bg-violet-100 text-violet-700 px-3 py-1.5 rounded-lg font-medium transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
            {extrayendo ? "Leyendo PDF..." : "Autocompletar con este PDF"}
          </button>
          <span className="text-xs text-gray-400">
            Funciona mejor con actas digitales recientes.
          </span>
        </div>

        {camposDetectados.length > 0 && (
          <div className="mt-2.5 bg-violet-50 border border-violet-100 rounded-lg px-3.5 py-2.5">
            <p className="text-xs text-violet-800">
              <span className="font-medium">Campos autocompletados:</span> {camposDetectados.join(", ")}.
              Verifica que coincidan con el documento.
            </p>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !archivo}
        className="mt-6 bg-ugel-navy hover:bg-ugel-navy-dark text-white px-5 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Subiendo..." : "Indexar Acta"}
      </button>
    </form>
  );
}