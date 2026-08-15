import { useState } from "react";
import { Document, Page } from "react-pdf";
import { actasApi } from "../../api/endpoints/actas.api";
import {
  X, ZoomIn, ZoomOut, RotateCcw, RotateCw,
  Printer, ChevronLeft, ChevronRight, FileWarning,
} from "lucide-react";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

const ESCALA_MIN = 0.5;
const ESCALA_MAX = 2.5;
const ESCALA_PASO = 0.25;

export default function PdfViewer({ actaId, fileUrl, onClose }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [loadError, setLoadError] = useState(false);
  const [scale, setScale] = useState(1.2);
  const [rotacion, setRotacion] = useState(0);
  const [imprimiendo, setImprimiendo] = useState(false);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setLoadError(false);
  };

  const zoomIn = () => setScale((s) => Math.min(s + ESCALA_PASO, ESCALA_MAX));
  const zoomOut = () => setScale((s) => Math.max(s - ESCALA_PASO, ESCALA_MIN));
  const rotarIzquierda = () => setRotacion((r) => (r - 90 + 360) % 360);
  const rotarDerecha = () => setRotacion((r) => (r + 90) % 360);

  const handleImprimir = async () => {
    setImprimiendo(true);
    try {
      await actasApi.registrarImpresion(actaId);
      window.print();
    } catch {
      alert("No se pudo registrar la impresión. Intente nuevamente.");
    } finally {
      setImprimiendo(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #acta-print-area, #acta-print-area * { visibility: visible; }
          #acta-print-area { position: absolute; top: 0; left: 0; width: 100%; }
        }
      `}</style>

      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden"
        style={{ animation: "scaleIn 0.15s ease-out" }}
      >
        {/* Barra superior */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 print:hidden shrink-0">
          <h3 className="font-semibold text-gray-800 text-sm">Visor de Acta</h3>

          <div className="flex items-center gap-2">
            {/* Zoom */}
            <div className="flex items-center gap-0.5 bg-gray-50 rounded-lg px-1 py-1 border border-gray-100">
              <button onClick={zoomOut} className="p-1.5 rounded-md text-gray-500 hover:bg-white hover:text-ugel-navy transition" title="Alejar">
                <ZoomOut className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
              <span className="text-xs text-gray-500 w-10 text-center font-mono">{Math.round(scale * 100)}%</span>
              <button onClick={zoomIn} className="p-1.5 rounded-md text-gray-500 hover:bg-white hover:text-ugel-navy transition" title="Acercar">
                <ZoomIn className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>

            {/* Rotación */}
            <div className="flex items-center gap-0.5 bg-gray-50 rounded-lg px-1 py-1 border border-gray-100">
              <button onClick={rotarIzquierda} className="p-1.5 rounded-md text-gray-500 hover:bg-white hover:text-ugel-navy transition" title="Girar a la izquierda">
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
              <button onClick={rotarDerecha} className="p-1.5 rounded-md text-gray-500 hover:bg-white hover:text-ugel-navy transition" title="Girar a la derecha">
                <RotateCw className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>

            <button
              onClick={handleImprimir}
              disabled={imprimiendo}
              className="flex items-center gap-1.5 text-xs font-medium bg-gray-50 hover:bg-ugel-sky-light hover:text-ugel-navy text-gray-600 px-3 py-2 rounded-lg border border-gray-100 transition disabled:opacity-50"
              title="Imprime únicamente la página actualmente visible"
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={2} />
              {imprimiendo ? "Registrando..." : "Imprimir página"}
            </button>

            <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:bg-gray-50 hover:text-gray-700 transition">
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Contenido del PDF */}
        <div className="flex-1 overflow-auto flex justify-center p-6 bg-gray-100" id="acta-print-area">
          {loadError ? (
            <div className="flex flex-col items-center justify-center text-center max-w-xs my-auto">
              <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-3">
                <FileWarning className="w-6 h-6 text-red-400" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-gray-700">No se pudo cargar el archivo</p>
              <p className="text-xs text-gray-400 mt-1">Verifique su sesión o intente nuevamente.</p>
            </div>
          ) : (
            <Document
              file={{ url: fileUrl, withCredentials: true }}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={() => setLoadError(true)}
              loading={
                <div className="flex flex-col items-center gap-2 my-auto">
                  <div className="w-8 h-8 border-2 border-gray-200 border-t-ugel-navy rounded-full animate-spin" />
                  <p className="text-xs text-gray-400">Cargando documento...</p>
                </div>
              }
            >
              <Page
                pageNumber={pageNumber}
                scale={scale}
                rotate={rotacion}
                renderTextLayer={true}
                renderAnnotationLayer={true}
                className="shadow-lg"
              />
            </Document>
          )}
        </div>

        {/* Paginación */}
        {numPages && (
          <div className="flex items-center justify-center gap-3 p-3 border-t border-gray-100 print:hidden shrink-0">
            <button
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber((p) => p - 1)}
              className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-ugel-sky-light hover:text-ugel-navy transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2} />
              Anterior
            </button>
            <span className="text-xs text-gray-500 font-mono">
              Página {pageNumber} de {numPages}
            </span>
            <button
              disabled={pageNumber >= numPages}
              onClick={() => setPageNumber((p) => p + 1)}
              className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-ugel-sky-light hover:text-ugel-navy transition"
            >
              Siguiente
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}