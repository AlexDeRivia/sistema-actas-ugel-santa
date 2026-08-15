import { useState } from "react";
import { X, LifeBuoy } from "lucide-react";
import { soporteApi } from "../../api/endpoints/soporte.api";
import { authApi } from "../../api/endpoints/auth.api";
import { useAuth } from "../../context/AuthContext";
import { useAlert } from "../../context/AlertContext";

const TIPOS = [
  { value: "contrasena", label: "Olvidé mi contraseña" },
  { value: "datos_personales", label: "Actualizar mis datos personales" },
  { value: "consulta_actas", label: "Consulta sobre una acta" },
  { value: "otro", label: "Otro" },
];

export default function SolicitudSoporteModal({ onClose, tipoInicial = "contrasena" }) {
  const { user } = useAuth();
  const { showAlert } = useAlert();

  const [form, setForm] = useState({
    tipo: tipoInicial, mensaje: "", nombre_contacto: "", email_contacto: "",
  });
  const [errors, setErrors] = useState({});
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setEnviando(true);

    try {
      if (!user) {
        await authApi.getCsrfCookie(); // asegura la cookie CSRF si no hay sesión activa
      }
      await soporteApi.crear(form);
      showAlert("Tu solicitud fue registrada. El Administrador la revisará pronto.", "success", "Solicitud Enviada");
      onClose();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        showAlert("Ocurrió un error al enviar tu solicitud.", "error");
      }
    } finally {
      setEnviando(false);
    }
  };

  const claseInput = (tieneError) =>
    `w-full border rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 transition ${
      tieneError ? "border-red-300 focus:ring-red-200" : "border-gray-200 focus:ring-ugel-sky/40 focus:border-ugel-sky"
    }`;
  const claseLabel = "block text-xs font-medium text-gray-600 mb-1.5";

  return (
    <div className="fixed inset-0 bg-gray-900/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden" style={{ animation: "scaleIn 0.15s ease-out" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center">
              <LifeBuoy className="w-4 h-4" strokeWidth={2} />
            </div>
            <h3 className="font-semibold text-gray-800 text-sm">Solicitar Ayuda</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {!user && (
            <p className="text-xs text-gray-500 bg-gray-50 rounded-lg px-3.5 py-2.5 mb-4">
              No es necesario iniciar sesión. Completa tus datos para que el Administrador pueda contactarte.
            </p>
          )}

          <div className="space-y-4">
            {!user && (
              <>
                <div>
                  <label className={claseLabel}>Nombre completo</label>
                  <input name="nombre_contacto" value={form.nombre_contacto} onChange={handleChange} required className={claseInput(errors.nombre_contacto)} />
                  {errors.nombre_contacto && <p className="text-red-500 text-xs mt-1">{errors.nombre_contacto[0]}</p>}
                </div>
                <div>
                  <label className={claseLabel}>Correo electrónico</label>
                  <input type="email" name="email_contacto" value={form.email_contacto} onChange={handleChange} required className={claseInput(errors.email_contacto)} />
                  {errors.email_contacto && <p className="text-red-500 text-xs mt-1">{errors.email_contacto[0]}</p>}
                </div>
              </>
            )}

            <div>
              <label className={claseLabel}>Tipo de solicitud</label>
              <select name="tipo" value={form.tipo} onChange={handleChange} className={claseInput()}>
                {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            <div>
              <label className={claseLabel}>Mensaje</label>
              <textarea
                name="mensaje" value={form.mensaje} onChange={handleChange} required rows={4}
                placeholder="Describe brevemente tu solicitud..."
                className={claseInput(errors.mensaje)}
              />
              {errors.mensaje && <p className="text-red-500 text-xs mt-1">{errors.mensaje[0]}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition">
              Cancelar
            </button>
            <button type="submit" disabled={enviando} className="px-4 py-2 text-sm text-white bg-ugel-navy rounded-lg hover:bg-ugel-navy-dark transition disabled:opacity-50">
              {enviando ? "Enviando..." : "Enviar Solicitud"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}