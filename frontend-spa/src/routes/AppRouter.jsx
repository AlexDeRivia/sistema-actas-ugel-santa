import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import MainLayout from "../components/layout/MainLayout";

import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import ActaSearchPage from "../pages/ActaSearchPage";
import ActaUploadPage from "../pages/ActaUploadPage";
import UsersManagementPage from "../pages/UsersManagementPage";
import NoAutorizadoPage from "../pages/NoAutorizadoPage";
import MiPerfilPage from "../pages/MiPerfilPage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/no-autorizado" element={<NoAutorizadoPage />} />

        {/* Rutas protegidas: cualquier usuario autenticado */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/mi-perfil" element={<MiPerfilPage />} />
            <Route path="/actas/buscar" element={<ActaSearchPage />} />

            {/* Rutas protegidas: solo Admin y Operador */}
            <Route
              element={<ProtectedRoute allowedRoles={["administrador", "operador"]} />}
            >
              <Route path="/actas/subir" element={<ActaUploadPage />} />
            </Route>

            {/* Ruta protegida: solo Admin */}
            <Route element={<ProtectedRoute allowedRoles={["administrador"]} />}>
              <Route path="/usuarios" element={<UsersManagementPage />} />
            </Route>
          </Route>
        </Route>

        {/* Redirección por defecto */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}