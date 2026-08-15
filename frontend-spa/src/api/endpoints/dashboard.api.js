import axiosClient from "../axiosClient";

export const dashboardApi = {
  resumen: () => axiosClient.get("/api/dashboard/resumen"),
  actasPorPeriodo: () => axiosClient.get("/api/dashboard/actas-por-periodo"),
  productividadOperadores: () => axiosClient.get("/api/dashboard/productividad-operadores"),
  actividadReciente: () => axiosClient.get("/api/dashboard/actividad-reciente"),
  busquedasSinResultado: () => axiosClient.get("/api/dashboard/busquedas-sin-resultado"),
  accesosDocumentos: () => axiosClient.get("/api/dashboard/accesos-documentos"), 
  miResumen: () => axiosClient.get("/api/dashboard/mi-resumen"),
  colaTrabajo: () => axiosClient.get("/api/dashboard/cola-trabajo"),
  conteoNotificaciones: () => axiosClient.get("/api/dashboard/conteo-notificaciones"),
  historialEdiciones: () => axiosClient.get("/api/dashboard/historial-ediciones"),
  reporteMensualPdf: (mes, anio) =>
  axiosClient.get("/api/dashboard/reporte-mensual-pdf", {
    params: { mes, anio },
    responseType: "blob",
  }),
  distribucionNivel: () => axiosClient.get("/api/dashboard/distribucion-nivel"),
  tendenciaIndexacion: () => axiosClient.get("/api/dashboard/tendencia-indexacion"),

};