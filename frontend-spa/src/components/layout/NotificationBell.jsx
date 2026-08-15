import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dashboardApi } from "../../api/endpoints/dashboard.api";
import { ListItemSkeleton } from "../dashboard/DashboardSkeletons";
import { Bell, Inbox, ArrowRight } from "lucide-react";
import { formatearFiltros } from "../../utils/formatearFiltros";

const INTERVALO_ACTUALIZACION_MS = 60000;

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState([]);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [cargandoItems, setCargandoItems] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!user || user.role === "consultor") return;

    const cargarConteo = () => {
      dashboardApi.conteoNotificaciones()
        .then(({ data }) => setTotal(data.total))
        .catch(() => {});
    };

    cargarConteo();
    const intervalo = setInterval(cargarConteo, INTERVALO_ACTUALIZACION_MS);
    return () => clearInterval(intervalo);
  }, [user]);

  useEffect(() => {
    const handleClickFuera = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setPanelAbierto(false);
      }
    };
    document.addEventListener("mousedown", handleClickFuera);
    return () => document.removeEventListener("mousedown", handleClickFuera);
  }, []);

  const togglePanel = async () => {
    const abrira = !panelAbierto;
    setPanelAbierto(abrira);

    if (abrira) {
      setCargandoItems(true);
      try {
        const { data } = await dashboardApi.colaTrabajo();
        setItems(data);
      } catch {
        setItems([]);
      } finally {
        setCargandoItems(false);
      }
    }
  };

  const irAlDashboard = () => {
    setPanelAbierto(false);
    navigate("/dashboard");
  };

  if (!user || user.role === "consultor") return null;

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={togglePanel}
        className="relative p-2 rounded-lg hover:bg-ugel-sky-light transition"
        title="Actas pendientes de digitalizar"
      >
        <Bell className="w-5 h-5 text-gray-600" strokeWidth={2} />

        {total > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-white">
            {total > 9 ? "9+" : total}
          </span>
        )}
      </button>

      {panelAbierto && (
        <div
          className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden origin-top-right"
          style={{ animation: "scaleIn 0.15s ease-out" }}
        >
          <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-800">Actas Pendientes</p>
              <p className="text-xs text-gray-400">Solicitudes sin digitalizar aún</p>
            </div>
            {total > 0 && (
              <span className="text-xs font-semibold bg-red-50 text-red-600 px-2 py-0.5 rounded-full">
                {total}
              </span>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {cargandoItems ? (
              <div className="p-4">
                <ListItemSkeleton filas={3} />
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center mb-2">
                  <Inbox className="w-4.5 h-4.5 text-gray-300" strokeWidth={1.5} />
                </div>
                <p className="text-xs text-gray-500">No hay actas pendientes por el momento.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {items.map((item, idx) => (
                  <li
                    key={item.id}
                    className="px-4 py-3 hover:bg-gray-50 transition"
                    style={{ animation: `fadeSlideUp 0.25s ease-out ${idx * 0.04}s both` }}
                  >
                    <p className="text-sm text-gray-700">
                      {formatearFiltros(item.filtros)}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">{item.fecha}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            onClick={irAlDashboard}
            className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-ugel-navy hover:bg-ugel-sky-light py-2.5 transition"
          >
            Ver todo en el Dashboard
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
}