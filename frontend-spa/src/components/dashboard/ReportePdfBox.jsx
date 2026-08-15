import { useState } from "react";
import { dashboardApi } from "../../api/endpoints/dashboard.api";
import { downloadBlob } from "../../utils/downloadBlob";
import { useAlert } from "../../context/AlertContext";
import { FileDown, Calendar } from "lucide-react";

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export default function ReportePdfBox() {
  const { showAlert } = useAlert();
  const hoy = new Date();
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [anio, setAnio] = useState(hoy.getFullYear());
  const [generando, setGenerando] = useState(false);

  const handleDescargar = async () => {
    setGenerando(true);
    try {
      const response = await dashboardApi.reporteMensualPdf(mes, anio);
      downloadBlob(response.data, `reporte_actas_${mes}_${anio}.pdf`);
    } catch {
      showAlert("No se pudo generar el reporte PDF.", "error");
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
      <div className="flex items-center gap-2.5 mb-1">
        <div className="w-8 h-8 rounded-lg bg-ugel-sky-light text-ugel-navy flex items-center justify-center shrink-0">
          <FileDown className="w-4 h-4" strokeWidth={2} />
        </div>
        <h2 className="text-sm font-semibold text-gray-800">Reporte Mensual para Firma</h2>
      </div>
      <p className="text-xs text-gray-400 mb-4 ml-[42px]">
        Genera un PDF formal con las actas indexadas en el periodo, listo para imprimir y firmar.
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">Mes</label>
          <select
            value={mes}
            onChange={(e) => setMes(Number(e.target.value))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ugel-sky/40 focus:border-ugel-sky transition"
          >
            {MESES.map((nombre, idx) => (
              <option key={idx} value={idx + 1}>{nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">Año</label>
          <input
            type="number"
            value={anio}
            onChange={(e) => setAnio(Number(e.target.value))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-24 focus:outline-none focus:ring-2 focus:ring-ugel-sky/40 focus:border-ugel-sky transition font-mono"
          />
        </div>
        <button
          onClick={handleDescargar}
          disabled={generando}
          className="bg-ugel-navy hover:bg-ugel-navy-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50 flex items-center gap-2"
        >
          <Calendar className="w-3.5 h-3.5" strokeWidth={2} />
          {generando ? "Generando..." : "Descargar Reporte PDF"}
        </button>
      </div>
    </div>
  );
}