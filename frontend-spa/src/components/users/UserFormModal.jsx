import { useEffect, useState } from "react";
import { usersApi } from "../../api/endpoints/users.api";
import { X, UserPlus, UserCog } from "lucide-react";
import PasswordInput from "../ui/PasswordInput";
import PasswordStrengthHints from "../ui/PasswordStrengthHints";

const ROLES = ["administrador", "operador", "consultor"];

export default function UserFormModal({ usuario, onClose, onSaved }) {
  const esEdicion = Boolean(usuario);

  const [form, setForm] = useState({
    name: "", dni: "", telefono: "", email: "", password: "",
    role: "consultor", cargo: "", is_active: true,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (usuario) {
      setForm({
        name: usuario.name,
        dni: usuario.dni || "",
        telefono: usuario.telefono || "",
        email: usuario.email,
        password: "",
        role: usuario.role,
        cargo: usuario.cargo || "",
        is_active: usuario.is_active,
      });
    }
  }, [usuario]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError("");
    setSaving(true);

    try {
      if (esEdicion) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await usersApi.update(usuario.id, payload);
      } else {
        await usersApi.create(form);
      }
      onSaved();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
        if (err.response.data.message && !err.response.data.errors) {
          setServerError(err.response.data.message);
        }
      } else {
        setServerError("Ocurrió un error al guardar el usuario.");
      }
    } finally {
      setSaving(false);
    }
  };

  const claseInput = (tieneError) =>
    `w-full border rounded-lg px-3.5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
      tieneError
        ? "border-red-300 focus:ring-red-200 focus:border-red-400"
        : "border-gray-200 focus:ring-ugel-sky/40 focus:border-ugel-sky"
    }`;

  const claseLabel = "block text-xs font-medium text-gray-600 mb-1.5";

  return (
    <div className="fixed inset-0 bg-gray-900/40 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
        style={{ animation: "scaleIn 0.15s ease-out" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center">
              {esEdicion ? <UserCog className="w-4 h-4" strokeWidth={2} /> : <UserPlus className="w-4 h-4" strokeWidth={2} />}
            </div>
            <h3 className="font-semibold text-gray-800 text-sm">
              {esEdicion ? "Editar Usuario" : "Nuevo Usuario"}
            </h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 max-h-[75vh] overflow-y-auto">
          {serverError && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-100">
              {serverError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className={claseLabel}>Nombre completo</label>
              <input name="name" value={form.name} onChange={handleChange} required className={claseInput(errors.name)} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={claseLabel}>DNI <span className="text-gray-400">(opcional)</span></label>
                <input name="dni" value={form.dni} onChange={handleChange} maxLength={8} className={claseInput(errors.dni)} />
                {errors.dni && <p className="text-red-500 text-xs mt-1">{errors.dni[0]}</p>}
              </div>
              <div>
                <label className={claseLabel}>Teléfono <span className="text-gray-400">(opcional)</span></label>
                <input
                  name="telefono"
                  value={form.telefono}
                  onChange={(e) => {
                    const soloNumeros = e.target.value.replace(/\D/g, "").slice(0, 9);
                    setForm({ ...form, telefono: soloNumeros });
                  }}
                  placeholder="9 dígitos"
                  className={claseInput()}
                />
              </div>
            </div>

            <div>
              <label className={claseLabel}>Correo electrónico</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required className={claseInput(errors.email)} />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email[0]}</p>}
            </div>

            <div>
              <label className={claseLabel}>
                Contraseña {esEdicion && <span className="text-gray-400">(dejar en blanco para no cambiar)</span>}
              </label>
              <PasswordInput
                name="password" value={form.password} onChange={handleChange}
                required={!esEdicion} className={claseInput(errors.password)}
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password[0]}</p>}
              {form.password.length > 0 && <PasswordStrengthHints value={form.password} />}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={claseLabel}>Rol</label>
                <select name="role" value={form.role} onChange={handleChange} className={claseInput()}>
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className={claseLabel}>Cargo <span className="text-gray-400">(opcional)</span></label>
                <input name="cargo" value={form.cargo} onChange={handleChange} placeholder="Ej: Técnico" className={claseInput()} />
              </div>
            </div>

            {esEdicion && (
              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange}
                  className="w-4 h-4 rounded border-gray-300 text-ugel-navy focus:ring-ugel-sky/40"
                />
                <span className="text-sm text-gray-700">Cuenta activa</span>
              </label>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-gray-100">
            <button
              type="button" onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition"
            >
              Cancelar
            </button>
            <button
              type="submit" disabled={saving}
              className="px-4 py-2 text-sm text-white bg-ugel-navy rounded-lg hover:bg-ugel-navy-dark transition disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}