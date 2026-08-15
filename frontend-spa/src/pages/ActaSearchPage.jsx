import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { actasApi } from "../api/endpoints/actas.api";
import { useAuth } from "../context/AuthContext";
import { useAlert } from "../context/AlertContext";
import { downloadBlob } from "../utils/downloadBlob";
import ActaSearchFilters from "../components/actas/ActaSearchFilters";
import ActaEditModal from "../components/actas/ActaEditModal";
import PdfViewer from "../components/actas/PdfViewer";
import Pagination from "../components/ui/Pagination";
import TableSkeleton from "../components/ui/TableSkeleton";
import AvatarInicial from "../components/ui/AvatarInicial";
import { FileSpreadsheet, FileText, Pencil, Inbox } from "lucide-react";

const COLOR_BADGE_NIVEL = {
  Inicial: "bg-ugel-sky-light text-ugel-sky",
  Primaria: "bg-blue-50 text-ugel-navy",
  Secundaria: "bg-slate-100 text-slate-700",
};

export default function ActaSearchPage() {
  const location = useLocation();
  const filtrosIniciales = location.state?.filtrosIniciales || {};

  const { user } = useAuth();
  const { showAlert } = useAlert();
  const puedeGestionar = user?.role === "administrador" || user?.role === "operador";

  const [actas, setActas] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actaSeleccionada, setActaSeleccionada] = useState(null);
  const [actaEditando, setActaEditando] = useState(null);
  const [filtrosActuales, setFiltrosActuales] = useState(filtrosIniciales);

  const buscar = async (filtros = filtrosActuales, page = 1) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await actasApi.search(filtros, page);
      setActas(data.data);
      setMeta(data.meta);
      setFiltrosActuales(filtros);
    } catch (err) {
      setError("Ocurrió un error al buscar las actas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buscar(filtrosIniciales, 1);
  }, []);

  const handleSearch = (filtros) => buscar(filtros, 1);

  const handlePageChange = (nuevaPagina) => {
    buscar(filtrosActuales, nuevaPagina);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExportar = async () => {
    try {
      const response = await actasApi.exportarExcel(filtrosActuales);
      const fecha = new Date().toISOString().slice(0, 10);
      downloadBlob(response.data, `actas_ugel_${fecha}.xlsx`);
    } catch {
      showAlert("No se pudo generar el archivo Excel.", "error");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Buscar Actas</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {meta ? `${meta.total} actas indexadas en el sistema` : "Consulta el archivo digital de actas"}
          </p>
        </div>
        {puedeGestionar && (
          <button
            onClick={handleExportar}
            className="bg-ugel-navy hover:bg-ugel-navy-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" strokeWidth={2} />
            Exportar a Excel
          </button>
        )}
      </div>

      <ActaSearchFilters onSearch={handleSearch} initialFiltros={filtrosIniciales} />

      {error && (
        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-100">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-5">
            <TableSkeleton filas={8} columnas={7} />
          </div>
        ) : actas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-3">
              <Inbox className="w-6 h-6 text-gray-300" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-medium text-gray-600">No se encontraron actas</p>
            <p className="text-xs text-gray-400 mt-1 max-w-xs">
              Ajusta los filtros de búsqueda, o si esperabas encontrar un acta específica,
              esta búsqueda ya quedó registrada para su priorización.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Código</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">I.E.</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Periodo</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Nivel</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Grado/Sección</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Subido por</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500 text-xs uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {actas.map((acta, idx) => (
                <tr
                  key={acta.id}
                  className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70 transition"
                  style={{ animation: `fadeSlideUp 0.3s ease-out ${idx * 0.03}s both` }}
                >
                  <td className="py-3 px-4 font-mono text-xs text-gray-700">{acta.codigo_modular}</td>
                  <td className="py-3 px-4 text-gray-700">{acta.nombre_ie}</td>
                  <td className="py-3 px-4 font-mono text-xs text-gray-700">{acta.periodo_lectivo}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${COLOR_BADGE_NIVEL[acta.nivel_educativo] || "bg-gray-100 text-gray-600"}`}>
                      {acta.nivel_educativo}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{acta.grado}° "{acta.seccion}"</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <AvatarInicial nombre={acta.subido_por} />
                      <span className="text-gray-700 text-xs">{acta.subido_por}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setActaSeleccionada(acta)}
                        title="Ver PDF"
                        className="p-2 rounded-lg text-gray-500 hover:bg-ugel-sky-light hover:text-ugel-navy transition"
                      >
                        <FileText className="w-4 h-4" strokeWidth={2} />
                      </button>
                      {puedeGestionar && (
                        <button
                          onClick={() => setActaEditando(acta)}
                          title="Editar"
                          className="p-2 rounded-lg text-gray-500 hover:bg-ugel-sky-light hover:text-ugel-navy transition"
                        >
                          <Pencil className="w-4 h-4" strokeWidth={2} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Pagination meta={meta} onPageChange={handlePageChange} />

      {actaSeleccionada && (
        <PdfViewer
          actaId={actaSeleccionada.id}
          fileUrl={actasApi.getViewUrl(actaSeleccionada.id)}
          onClose={() => setActaSeleccionada(null)}
        />
      )}

      {actaEditando && (
        <ActaEditModal
          acta={actaEditando}
          onClose={() => setActaEditando(null)}
          onSaved={() => {
            setActaEditando(null);
            buscar(filtrosActuales, meta?.current_page || 1);
          }}
        />
      )}
    </div>
  );
}