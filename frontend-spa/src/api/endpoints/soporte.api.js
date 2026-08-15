import axiosClient from "../axiosClient";

export const soporteApi = {
  crear: (datos) => axiosClient.post("/api/solicitudes-soporte", datos),
  listar: (filtros = {}, page = 1) =>
    axiosClient.get("/api/solicitudes-soporte", { params: { ...filtros, page } }),
  actualizarEstado: (id, datos) =>
    axiosClient.patch(`/api/solicitudes-soporte/${id}`, datos),
  conteoPendientes: () => axiosClient.get("/api/solicitudes-soporte-conteo"),
};