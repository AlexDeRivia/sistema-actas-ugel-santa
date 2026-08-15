import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAlert } from "../context/AlertContext";
import logoUgel from "../assets/logo-ugel.jpg";
import PasswordInput from "../components/ui/PasswordInput";
import SolicitudSoporteModal from "../components/soporte/SolicitudSoporteModal";


export default function LoginPage() {
  const { login, authNotice, clearAuthNotice } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [bloqueado, setBloqueado] = useState(false);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const ultimoAvisoMostrado = useRef(null);
  const [mostrarSoporte, setMostrarSoporte] = useState(false);

  useEffect(() => {
    if (authNotice && authNotice !== ultimoAvisoMostrado.current) {
      ultimoAvisoMostrado.current = authNotice;
      showAlert(authNotice, "warning", "Aviso de Sesión");
      clearAuthNotice();
    }
  }, [authNotice]);

  useEffect(() => {
    if (!bloqueado || segundosRestantes <= 0) return;
    const intervalo = setInterval(() => {
      setSegundosRestantes((s) => {
        if (s <= 1) {
          setBloqueado(false);
          clearInterval(intervalo);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalo);
  }, [bloqueado]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (bloqueado) {
      showAlert("Demasiados intentos fallidos. Espera antes de volver a intentar.", "warning");
      return;
    }

    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const data = err.response?.data;

      if (err.response?.status === 429) {
        setBloqueado(true);
        setSegundosRestantes(data?.segundos_espera || 60);
        showAlert(data?.message, "error", "Acceso Bloqueado Temporalmente");
      } else {
        showAlert(data?.message || "Error al iniciar sesión.", "error", "No se pudo iniciar sesión");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">

        {/* Marca institucional */}
        <div className="flex flex-col items-center mb-8">
          <img src={logoUgel} alt="UGEL Santa" className="w-20 h-20 object-contain mb-4" />
          <h1 className="text-lg font-semibold text-gray-800 text-center leading-tight">
            Sistema de Gestión de Actas
          </h1>
          <p className="text-xs text-gray-400 mt-1 tracking-wide uppercase">
            UGEL Santa
          </p>
        </div>

        {/* Tarjeta del formulario */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-ugel-navy to-ugel-sky" />

          <form onSubmit={handleSubmit} className="p-7">
            <div className="mb-5">
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Correo electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-ugel-sky/40 focus:border-ugel-sky transition"
                placeholder="nombre@ugelsanta.gob.pe"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Contraseña
              </label>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-ugel-sky/40 focus:border-ugel-sky transition"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || bloqueado}
              className="w-full bg-ugel-navy hover:bg-ugel-navy-dark text-white py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {bloqueado
                ? `Bloqueado (${segundosRestantes}s)`
                : loading
                ? "Ingresando..."
                : "Ingresar"}
            </button>
            <button
              type="button"
              onClick={() => setMostrarSoporte(true)}
              className="w-full text-center text-xs text-ugel-navy hover:underline mt-4"
            >
              ¿Olvidaste tu contraseña o necesitas ayuda?
            </button>
          </form>
          {mostrarSoporte && (
            <SolicitudSoporteModal onClose={() => setMostrarSoporte(false)} />
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Uso exclusivo del personal autorizado de la UGEL Santa.
        </p>
      </div>
    </div>
  );
}