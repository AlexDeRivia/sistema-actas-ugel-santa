import { Link } from "react-router-dom";

export default function NoAutorizadoPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold text-gray-800">403</h1>
      <p className="text-gray-600">No tienes permisos para acceder a esta sección.</p>
      <Link to="/dashboard" className="text-blue-600 hover:underline text-sm">
        Volver al Dashboard
      </Link>
    </div>
  );
}