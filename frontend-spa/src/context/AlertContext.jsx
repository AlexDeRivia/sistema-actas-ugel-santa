import { createContext, useContext, useState, useCallback } from "react";

const AlertContext = createContext(null);

const ICONOS = {
  success: (
    <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  error: (
    <svg className="w-12 h-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  warning: (
    <svg className="w-12 h-12 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  info: (
    <svg className="w-12 h-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

export function AlertProvider({ children }) {
  const [alerta, setAlerta] = useState(null);   // { type, title, message }
  const [confirmacion, setConfirmacion] = useState(null); // { title, message, onConfirm, danger }
  const [visible, setVisible] = useState(false);

  const showAlert = useCallback((message, type = "success", title = null, autoCloseMs = 3000) => {
    const titulosPorDefecto = {
      success: "¡Listo!",
      error: "Ocurrió un error",
      warning: "Atención",
      info: "Información",
    };

    setAlerta({ type, title: title || titulosPorDefecto[type], message });
    setVisible(true);

    if (autoCloseMs) {
      setTimeout(() => setVisible(false), autoCloseMs);
    }
  }, []);

  const showConfirm = useCallback(({ title, message, onConfirm, danger = false }) => {
    setConfirmacion({ title, message, onConfirm, danger });
  }, []);

  const cerrarAlerta = () => setVisible(false);

  const confirmarYCerrar = () => {
    confirmacion?.onConfirm?.();
    setConfirmacion(null);
  };

  return (
    <AlertContext.Provider value={{ showAlert, showConfirm }}>
      {children}

      {/* Modal de Alerta (éxito/error/advertencia/info) */}
      {alerta && (
        <div
          className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/40 transition-opacity duration-200 ${
            visible ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          onClick={cerrarAlerta}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`bg-white rounded-xl shadow-2xl px-8 py-7 max-w-sm w-full mx-4 flex flex-col items-center text-center transition-all duration-200 ${
              visible ? "scale-100 opacity-100" : "scale-90 opacity-0"
            }`}
          >
            {ICONOS[alerta.type]}
            <h3 className="text-lg font-bold text-gray-800 mt-3">{alerta.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{alerta.message}</p>
            <button
              onClick={cerrarAlerta}
              className="mt-5 px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmación (acciones destructivas o importantes) */}
      {confirmacion && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-2xl px-8 py-7 max-w-sm w-full mx-4 flex flex-col items-center text-center animate-[scaleIn_0.15s_ease-out]">
            {confirmacion.danger ? ICONOS.warning : ICONOS.info}
            <h3 className="text-lg font-bold text-gray-800 mt-3">{confirmacion.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{confirmacion.message}</p>
            <div className="flex gap-3 mt-5 w-full">
              <button
                onClick={() => setConfirmacion(null)}
                className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarYCerrar}
                className={`flex-1 px-4 py-2 text-white text-sm font-medium rounded-lg transition ${
                  confirmacion.danger
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  return useContext(AlertContext);
}