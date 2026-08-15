import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useAlert } from "../context/AlertContext";
import { authApi } from "../api/endpoints/auth.api";
import { User, Lock, ShieldCheck } from "lucide-react";
import PerfilResumenCard from "../components/perfil/PerfilResumenCard";
import SeguridadTipsCard from "../components/perfil/SeguridadTipsCard";
import ContactarAdminCard from "../components/perfil/ContactarAdminCard";
import PasswordInput from "../components/ui/PasswordInput";
import PasswordStrengthHints from "../components/ui/PasswordStrengthHints";

export default function MiPerfilPage() {
  const { user, actualizarPerfil, logout, setAuthNotice } = useAuth();
  const { showAlert } = useAlert();
  const esAdministrador = user?.role === "administrador";

  const [form, setForm] = useState({
    name: "", email: "", dni: "", telefono: "", cargo: "",
    password_actual: "", password_nuevo: "", password_nuevo_confirmation: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [miembroDesde, setMiembroDesde] = useState("");

  useEffect(() => {
    authApi.me().then(({ data }) => {
      setForm((prev) => ({
        ...prev,
        name: data.user.name,
        email: data.user.email,
        dni: data.user.dni || "",
        telefono: data.user.telefono || "",
        cargo: data.user.cargo || "",
      }));
      setMiembroDesde(data.user.created_at);
      setCargando(false);
    });
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSaving(true);

    const seEstaCambiandoPassword = Boolean(form.password_nuevo);

    try {
      await actualizarPerfil(form);

      if (seEstaCambiandoPassword) {
        showAlert(
          "Tu contraseña se actualizó correctamente. Por seguridad, cerraremos tu sesión.",
          "success", "Contraseña Actualizada", 2200
        );
        setTimeout(async () => {
          await logout();
          setAuthNotice("Tu contraseña fue actualizada. Ingresa con tu nueva contraseña.");
        }, 2200);
      } else {
        showAlert("Tu perfil se actualizó correctamente.", "success");
        setForm((prev) => ({ ...prev, password_actual: "", password_nuevo: "", password_nuevo_confirmation: "" }));
      }
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        if (err.response.data.message && !err.response.data.errors) {
          showAlert(err.response.data.message, "error");
        }
      } else {
        showAlert("Ocurrió un error al actualizar tu perfil.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const claseInput = (editable, tieneError) =>
    `w-full border rounded-lg px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 ${
      !editable
        ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
        : tieneError
        ? "border-red-300 text-gray-800 focus:ring-red-200 focus:border-red-400"
        : "border-gray-200 text-gray-800 focus:ring-ugel-sky/40 focus:border-ugel-sky"
    }`;
  const claseLabel = "block text-xs font-medium text-gray-600 mb-1.5";

  if (cargando) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-5 animate-pulse">
          <div className="bg-white rounded-xl border border-gray-100 h-64" />
          <div className="bg-white rounded-xl border border-gray-100 h-32" />
        </div>
        <div className="lg:col-span-2 animate-pulse">
          <div className="bg-white rounded-xl border border-gray-100 h-96" />
        </div>
      </div>
    );
  }

  return (
    <div>
    <h1 className="text-2xl font-bold text-gray-800 mb-1">Mi Perfil</h1>
    <p className="text-sm text-gray-400 mb-6 capitalize">Rol: {user?.role}</p>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-1 space-y-5">
        <PerfilResumenCard
          nombre={form.name}
          rol={user?.role}
          cargo={form.cargo}
          miembroDesde={miembroDesde}
        />
        {!esAdministrador && <ContactarAdminCard />}
        <SeguridadTipsCard />
      </div>

      <div className="lg:col-span-2">

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Sección: Datos personales */}
        <div className="p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center">
              <User className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-800">Datos Personales</h2>
              {!esAdministrador && (
                <p className="text-xs text-gray-400">Gestionados por el Administrador</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className={claseLabel}>Nombre completo</label>
              <input
                name="name" value={form.name} onChange={handleChange}
                disabled={!esAdministrador} required={esAdministrador}
                className={claseInput(esAdministrador, errors.name)}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>}
            </div>

            <div>
              <label className={claseLabel}>Correo electrónico</label>
              <input
                type="email" name="email" value={form.email} onChange={handleChange}
                disabled={!esAdministrador} required={esAdministrador}
                className={claseInput(esAdministrador, errors.email)}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email[0]}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={claseLabel}>DNI</label>
                <input
                  name="dni" value={form.dni} onChange={handleChange} maxLength={8}
                  disabled={!esAdministrador} className={`${claseInput(esAdministrador, errors.dni)} font-mono`}
                />
                {errors.dni && <p className="text-red-500 text-xs mt-1">{errors.dni[0]}</p>}
              </div>
              <div>
                <label className={claseLabel}>Teléfono</label>
                <input
                  name="telefono"
                  value={form.telefono}
                  onChange={(e) => {
                    const soloNumeros = e.target.value.replace(/\D/g, "").slice(0, 9);
                    setForm({ ...form, telefono: soloNumeros });
                  }}
                  disabled={!esAdministrador}
                  className={claseInput(esAdministrador)}
                />
              </div>
            </div>

            <div>
              <label className={claseLabel}>Cargo</label>
              <input
                name="cargo" value={form.cargo} onChange={handleChange}
                disabled={!esAdministrador}
                placeholder={esAdministrador ? "Ej: Técnico de Archivo" : ""}
                className={claseInput(esAdministrador)}
              />
            </div>
          </div>
        </div>

        {/* Sección: Seguridad */}
        <div className="p-6 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center">
              <Lock className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-800">Seguridad</h2>
              <p className="text-xs text-gray-400">Cambiar contraseña (opcional)</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className={claseLabel}>Contraseña actual</label>
              <PasswordInput
                name="password_actual" value={form.password_actual} onChange={handleChange}
                className={claseInput(true, errors.password_actual)}
              />
              {errors.password_actual && <p className="text-red-500 text-xs mt-1">{errors.password_actual[0]}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={claseLabel}>Nueva contraseña</label>
                <PasswordInput
                  name="password_nuevo" value={form.password_nuevo} onChange={handleChange}
                  className={claseInput(true, errors.password_nuevo)}
                />
                {errors.password_nuevo && <p className="text-red-500 text-xs mt-1">{errors.password_nuevo[0]}</p>}
                {form.password_nuevo.length > 0 && <PasswordStrengthHints value={form.password_nuevo} />}
              </div>
              <div>
                <label className={claseLabel}>Confirmar contraseña</label>
                <PasswordInput
                  name="password_nuevo_confirmation" value={form.password_nuevo_confirmation} onChange={handleChange}
                  className={claseInput(true)}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 mt-4 text-xs text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
            Al cambiar tu contraseña, se cerrará tu sesión por seguridad.
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button
            type="submit" disabled={saving}
            className="bg-ugel-navy hover:bg-ugel-navy-dark text-white px-5 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </form>
      </div>
    </div>
    </div>
  );
}