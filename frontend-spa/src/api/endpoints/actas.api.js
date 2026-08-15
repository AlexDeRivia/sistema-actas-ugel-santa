import axiosClient from "../axiosClient";

export const actasApi = {
  store: (formData) =>
    axiosClient.post("/api/actas", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  search: (filtros, page = 1) =>
    axiosClient.get("/api/actas", { params: { ...filtros, page } }),

  getViewUrl: (actaId) => `${axiosClient.defaults.baseURL}/api/actas/${actaId}/ver`,

  registrarImpresion: (actaId) =>
    axiosClient.post(`/api/actas/${actaId}/registrar-impresion`),
  
  buscarInstituciones: (q) => axiosClient.get("/api/instituciones/buscar", { params: { q } }),

  update: (id, formData) =>
  axiosClient.post(`/api/actas/${id}?_method=PUT`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }),

  misRecientes: () => axiosClient.get("/api/actas/mis-recientes"),

  exportarExcel: (filtros) =>
  axiosClient.get("/api/actas/exportar", { params: filtros, responseType: "blob" }),


  extraerDatos: (archivo) => {
    const formData = new FormData();
    formData.append("archivo_pdf", archivo);
    return axiosClient.post("/api/actas/extraer-datos", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

};