import axiosClient from "../axiosClient";

export const authApi = {
  getCsrfCookie: () => axiosClient.get("/sanctum/csrf-cookie"),
  login: (credentials) => axiosClient.post("/api/login", credentials),
  logout: () => axiosClient.post("/api/logout"),
  me: () => axiosClient.get("/api/me"),
  updateProfile: (datos) => axiosClient.put("/api/me", datos),
};