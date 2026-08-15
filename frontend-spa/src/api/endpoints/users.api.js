import axiosClient from "../axiosClient";

export const usersApi = {
  list: (filtros = {}, page = 1) =>
    axiosClient.get("/api/users", { params: { ...filtros, page } }),

  create: (datos) => axiosClient.post("/api/users", datos),

  update: (id, datos) => axiosClient.put(`/api/users/${id}`, datos),

  deactivate: (id) => axiosClient.delete(`/api/users/${id}`),

  reactivate: (id) => axiosClient.patch(`/api/users/${id}/reactivar`),
};