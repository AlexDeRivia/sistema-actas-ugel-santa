import axios from "axios";

const axiosClient = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
  },
});


axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const esPeticionDeLogin = url.includes("/api/login");

    if (status === 401 && !esPeticionDeLogin) {
      const mensaje = error.response?.data?.message
        || "Tu sesión ha finalizado. Por favor, ingresa nuevamente.";
      window.dispatchEvent(new CustomEvent("session-expired", { detail: { message: mensaje } }));
    }

    return Promise.reject(error);
  }
);

export default axiosClient;