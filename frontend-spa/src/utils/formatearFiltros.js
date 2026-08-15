const ETIQUETAS_FILTROS = {
  codigo_modular: "Código Modular",
  nombre_ie: "Institución",
  periodo_lectivo: "Periodo",
  nivel_educativo: "Nivel",
  grado: "Grado",
  seccion: "Sección",
};

export function formatearFiltros(filtros) {
  return Object.entries(filtros)
    .map(([campo, valor]) => `${ETIQUETAS_FILTROS[campo] || campo}: ${valor}`)
    .join(" · ");
}