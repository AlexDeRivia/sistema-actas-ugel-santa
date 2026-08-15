import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

const CLAVE_STORAGE = "ugel_sidebar_colapsado";

export default function MainLayout() {
  const [colapsado, setColapsado] = useState(() => {
    return localStorage.getItem(CLAVE_STORAGE) === "true";
  });

  const toggleSidebar = () => {
    setColapsado((prev) => {
      const nuevoValor = !prev;
      localStorage.setItem(CLAVE_STORAGE, String(nuevoValor));
      return nuevoValor;
    });
  };

  return (
    <div className="flex">
      <Sidebar colapsado={colapsado} onToggle={toggleSidebar} />
      <div className="flex-1">
        <Navbar />
        <main className="p-6 bg-gray-50 min-h-[calc(100vh-4rem)] flex flex-col">
          <div className="flex-1">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}