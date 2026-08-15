export default function Footer() {
  return (
    <footer className="text-center text-xs text-gray-400 py-4 mt-6 border-t border-gray-200">
      Sistema de Información para la Gestión y Consulta de Actas de Estudio — UGEL Santa © {new Date().getFullYear()}
    </footer>
  );
}