import { useState, useEffect, useRef } from "react";

const NIVELES = ["", "Inicial", "Primaria", "Secundaria"];

export default function ActaSearchFilters({ onSearch, initialFiltros = {} }) {
  const [filtros, setFiltros] = useState({
    codigo_modular: "",
    nombre_ie: "",
    periodo_lectivo: "",
    nivel_educativo: "",
    grado: "",
    seccion: "",
    ...initialFiltros,
  });

  const debounceRef = useRef(null);
  const primerRender = useRef(true);

  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearch(filtros);
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [filtros]);

  const handleChange = (e) => {
    setFiltros({ ...filtros, [e.target.name]: e.target.value });
  };

  const handleClear = () => {
    setFiltros({
      codigo_modular: "", nombre_ie: "", periodo_lectivo: "",
      nivel_educativo: "", grado: "", seccion: "",
    });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm mb-6 grid grid-cols-3 md:grid-cols-6 gap-3">
      <input
        name="codigo_modular" value={filtros.codigo_modular} onChange={handleChange}
        placeholder="Código Modular"
        className="border border-gray-300 rounded px-3 py-2 text-sm"
      />
      <input
        name="nombre_ie" value={filtros.nombre_ie} onChange={handleChange}
        placeholder="Nombre I.E."
        className="border border-gray-300 rounded px-3 py-2 text-sm"
      />
      <input
        name="periodo_lectivo" value={filtros.periodo_lectivo} onChange={handleChange}
        placeholder="Periodo (ej. 2015)"
        className="border border-gray-300 rounded px-3 py-2 text-sm"
      />
      <select
        name="nivel_educativo" value={filtros.nivel_educativo} onChange={handleChange}
        className="border border-gray-300 rounded px-3 py-2 text-sm"
      >
        {NIVELES.map((n) => (
          <option key={n} value={n}>{n === "" ? "Todos los niveles" : n}</option>
        ))}
      </select>
      <input
        name="grado" value={filtros.grado} onChange={handleChange}
        placeholder="Grado"
        className="border border-gray-300 rounded px-3 py-2 text-sm"
      />
      <input
        name="seccion" value={filtros.seccion} onChange={handleChange}
        placeholder="Sección"
        className="border border-gray-300 rounded px-3 py-2 text-sm"
      />

      <div className="col-span-3 md:col-span-6">
        <button
          type="button"
          onClick={handleClear}
          className="bg-gray-100 text-gray-600 px-4 py-2 rounded text-sm hover:bg-gray-200"
        >
          Limpiar filtros
        </button>
      </div>
    </div>
  );
}