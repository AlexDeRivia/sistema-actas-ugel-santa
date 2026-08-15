import { useState } from "react";
import { useLocation } from "react-router-dom";
import ActaForm from "../components/actas/ActaForm";
import ActaFormSidePanel from "../components/actas/ActaFormSidePanel";

export default function ActaUploadPage() {
  const location = useLocation();
  const valoresIniciales = location.state?.filtrosIniciales || {};
  const [refreshSignal, setRefreshSignal] = useState(0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Subir Acta</h1>
        <p className="text-sm text-gray-400 mt-0.5">Indexa una nueva acta con sus metadatos y archivo PDF</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <ActaForm onIndexado={() => setRefreshSignal((s) => s + 1)} valoresIniciales={valoresIniciales} />
        </div>
        <div className="lg:col-span-1">
          <ActaFormSidePanel refreshSignal={refreshSignal} />
        </div>
      </div>
    </div>
  );
}