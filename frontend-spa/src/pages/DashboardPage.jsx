import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dashboardApi } from "../api/endpoints/dashboard.api";
import KpiCard from "../components/dashboard/KpiCard";
import CoberturaChart from "../components/dashboard/CoberturaChart";
import EditLogItem from "../components/dashboard/EditLogItem";
import Tabs from "../components/ui/Tabs";
import TableSearchBox from "../components/ui/TableSearchBox";
import { filtrarPorTexto } from "../utils/filtrarPorTexto";
import GuiaRapidaCard from "../components/dashboard/GuiaRapidaCard";
import ReportePdfBox from "../components/dashboard/ReportePdfBox";
import { Search } from "lucide-react";
import { FileText, CalendarDays, Building2, UserCheck } from "lucide-react";
import { calcularTendencia } from "../utils/calcularTendencia";
import NivelDonutChart from "../components/dashboard/NivelDonutChart";
import TimelineItem from "../components/dashboard/TimelineItem";
import { SearchX, Eye, Printer, Pencil, FileEdit } from "lucide-react";
import { Trophy } from "lucide-react";
import AvatarInicial from "../components/ui/AvatarInicial";
import { KpiCardSkeleton, ChartSkeleton, ListItemSkeleton } from "../components/dashboard/DashboardSkeletons";
import GreetingHero from "../components/dashboard/GreetingHero";
import { Link } from "react-router-dom";
import { Upload, ArrowRight } from "lucide-react";
import { formatearFiltros } from "../utils/formatearFiltros";
import { useNavigate } from "react-router-dom";
import RadialGauge from "../components/dashboard/RadialGauge";
import AccesosRecientesGrid from "../components/dashboard/AccesosRecientesGrid";
import { Archive } from "lucide-react";
import TendenciaChart from "../components/dashboard/TendenciaChart";
import { soporteApi } from "../api/endpoints/soporte.api";
import EstadoSolicitudBadge from "../components/dashboard/EstadoSolicitudBadge";
import SolicitudGestionModal from "../components/soporte/SolicitudGestionModal";
import Pagination from "../components/ui/Pagination";
import { KeyRound, UserCog, FileQuestion, HelpCircle } from "lucide-react";


export default function DashboardPage() {
  const { user } = useAuth();

  const [resumen, setResumen] = useState(null);
  const [cobertura, setCobertura] = useState([]);
  const [productividad, setProductividad] = useState([]);
  const [actividad, setActividad] = useState([]);
  const [busquedasFallidas, setBusquedasFallidas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accesos, setAccesos] = useState([]);
  const [miResumen, setMiResumen] = useState(null);
  const [historialEdiciones, setHistorialEdiciones] = useState([]);
  const [filtroBusquedas, setFiltroBusquedas] = useState("");
  const [filtroAccesos, setFiltroAccesos] = useState("");
  const [filtroEdiciones, setFiltroEdiciones] = useState("");
  const [filtroProductividad, setFiltroProductividad] = useState("");
  const [filtroActividad, setFiltroActividad] = useState("");
  const [distribucionNivel, setDistribucionNivel] = useState([]);
  const navigate = useNavigate();
  const [tendencia, setTendencia] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [metaSolicitudes, setMetaSolicitudes] = useState(null);
  const [solicitudEditando, setSolicitudEditando] = useState(null);
  const [filtroSolicitudes, setFiltroSolicitudes] = useState("");
  const [mostrarResueltas, setMostrarResueltas] = useState(false);
  const COLOR_BADGE_NIVEL = {
    Inicial: "bg-ugel-sky-light text-ugel-sky",
    Primaria: "bg-blue-50 text-ugel-navy",
    Secundaria: "bg-slate-100 text-slate-700",
  };
  const ICONO_TIPO = {
    contrasena: { Icono: KeyRound, color: "bg-red-50 text-red-600" },
    datos_personales: { Icono: UserCog, color: "bg-ugel-sky-light text-ugel-navy" },
    consulta_actas: { Icono: FileQuestion, color: "bg-violet-50 text-violet-600" },
    otro: { Icono: HelpCircle, color: "bg-gray-100 text-gray-500" },
  };
  const cargarSolicitudes = async (page = 1) => {
    try {
      const { data } = await soporteApi.listar({ incluir_resueltas: mostrarResueltas }, page);
      setSolicitudes(data.data);
      setMetaSolicitudes(data.meta);
    } catch {
      // silencioso
    }
  };
  useEffect(() => {
    if (user?.role === "administrador") {
      cargarSolicitudes();
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === "administrador") {
      cargarSolicitudes(1);
    }
  }, [mostrarResueltas]);
  
  const tendenciaMensual = resumen
  ? calcularTendencia(resumen.actas_indexadas_este_mes, resumen.actas_mes_anterior)
  : null;
  // Carga las métricas completas SOLO si el usuario es Administrador
  useEffect(() => {
    if (user?.role !== "administrador") {
      setLoading(false);
      return;
    }
    

    const cargarTodo = async () => {
      try {
        const [r1, r2, r3, r4, r5, r6, r7, r8, r9] = await Promise.all([
          dashboardApi.resumen(),
          dashboardApi.actasPorPeriodo(),
          dashboardApi.productividadOperadores(),
          dashboardApi.actividadReciente(),
          dashboardApi.busquedasSinResultado(),
          dashboardApi.accesosDocumentos(),
          dashboardApi.historialEdiciones(),
          dashboardApi.distribucionNivel(),
          dashboardApi.tendenciaIndexacion(),
        ]);

        setResumen(r1.data);
        setCobertura(r2.data);
        setProductividad(r3.data);
        setActividad(r4.data.data); // ActaResource::collection envuelve en 'data'
        setBusquedasFallidas(r5.data);
        setAccesos(r6.data);
        setHistorialEdiciones(r7.data);
        setDistribucionNivel(r8.data);
        setTendencia(r9.data);
      } catch (err) {
        console.error("Error cargando dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    cargarTodo();
  }, [user]);

  // Carga el resumen personal SOLO si el usuario NO es Administrador (Operador/Consultor)
  useEffect(() => {
  if (user && user.role !== "administrador") {
    dashboardApi.miResumen()
      .then(({ data }) => setMiResumen(data))
      .catch((err) => {
        console.error("Error cargando mi-resumen:", err);
        setMiResumen({ rol: user.role, error: true });
      });
  }
}, [user]);

  // Vista simplificada para Operador/Consultor (el Dashboard completo es solo de gestión)
  if (user?.role !== "administrador") {
    return (
      <div>
        <GreetingHero
          nombre={user?.name}
          subtitulo={
            miResumen?.rol === "operador"
              ? "Aquí tienes un resumen de tu trabajo de indexación."
              : "Consulta el archivo digital de actas de la institución."
          }
        />

        {!miResumen ? (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <KpiCardSkeleton /><KpiCardSkeleton />
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <ListItemSkeleton filas={3} />
            </div>
          </div>
        ) : miResumen.rol === "operador" ? (
          <div className="space-y-6">
            {/* Fila superior: CTA + Medidor de productividad */}
            <div className="grid md:grid-cols-2 gap-4">
              <Link
                to="/actas/subir"
                className="relative flex flex-col justify-center bg-gradient-to-br from-ugel-navy to-ugel-navy-dark rounded-xl p-6 overflow-hidden hover:opacity-95 transition group"
              >
                <Upload className="absolute -right-4 -bottom-4 w-28 h-28 text-white/10 rotate-6" strokeWidth={1} />
                <p className="text-white font-semibold relative">Subir Nueva Acta</p>
                <p className="text-white/70 text-sm mt-1 relative">Indexa un documento nuevo al sistema</p>
                <span className="flex items-center gap-1.5 text-white text-sm font-medium mt-4 relative">
                  Empezar <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" strokeWidth={2} />
                </span>
              </Link>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center">
                <RadialGauge
                  value={miResumen.subidas_este_mes}
                  max={Math.max(miResumen.subidas_este_mes, miResumen.subidas_mes_anterior, 1)}
                  label="Actas indexadas este mes"
                  sublabel={`${miResumen.subidas_mes_anterior} el mes anterior · ${miResumen.total_subidas} en total`}
                />
              </div>
            </div>

            {/* Cola de trabajo como tarjetas accionables */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-1">Actas Pendientes de Digitalizar</h2>
              <p className="text-xs text-gray-400 mb-4">
                Solicitadas por ciudadanos o personal. Haz clic para indexarla directamente.
              </p>
              {miResumen.cola_trabajo.length === 0 ? (
                <p className="text-sm text-gray-500">No hay actas pendientes por el momento. Buen trabajo.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {miResumen.cola_trabajo.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => navigate("/actas/subir", { state: { filtrosIniciales: item.filtros } })}
                      className="text-left bg-amber-50/50 hover:bg-amber-50 border border-amber-100 border-l-4 border-l-amber-400 rounded-lg p-3.5 transition group"
                    >
                      <p className="text-xs text-gray-700">{formatearFiltros(item.filtros)}</p>
                      <div className="flex items-center justify-between mt-2.5">
                        <span className="text-[11px] text-gray-400">{item.fecha}</span>
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600">
                          Indexar ahora <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" strokeWidth={2.5} />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Últimas actas como cuadrícula de tarjetas */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">Tus Últimas Actas Indexadas</h2>
              {miResumen.ultimas_subidas.length === 0 ? (
                <p className="text-sm text-gray-500">Aún no has indexado ninguna acta.</p>
              ) : (
                <div className="grid sm:grid-cols-3 gap-3">
                  {miResumen.ultimas_subidas.map((a) => (
                    <div key={a.id} className="bg-gray-50 rounded-lg p-3.5 border border-gray-100">
                      <p className="font-mono text-[11px] text-gray-400">{a.codigo_modular}</p>
                      <p className="text-sm text-gray-700 font-medium mt-1 truncate">{a.nombre_ie}</p>
                      <p className="text-xs text-gray-400 mt-1">{a.periodo_lectivo} · {a.grado}° "{a.seccion}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2">
              <AccesosRecientesGrid items={miResumen.mis_visualizaciones_recientes} />
            </div>

            <div className="lg:col-span-1 space-y-5">
              <div className="relative bg-white rounded-xl shadow-sm border border-gray-100 p-5 overflow-hidden">
                <Archive className="absolute -right-3 -bottom-3 w-24 h-24 text-ugel-sky-light" strokeWidth={1} />
                <p className="text-xs text-gray-400 relative">Actas en el Sistema</p>
                <p className="text-3xl font-bold text-ugel-navy mt-1 relative">{miResumen.total_actas_sistema}</p>
                <p className="text-xs text-gray-400 mt-1 relative">Documentos digitalizados y disponibles</p>
              </div>

              <GuiaRapidaCard />
            </div>
          </div>
        )}
      </div>
    );
  }





  if (loading) {
    return (
      <div>
        <div className="h-7 w-56 bg-gray-100 rounded animate-pulse mb-6" />

        <div className="flex gap-1 border-b border-gray-200 mb-6">
          {["Resumen General", "Cobertura", "Auditoría y Cambios", "Productividad"].map((tab) => (
            <div key={tab} className="px-4 py-2.5">
              <div className="h-3.5 w-20 bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <KpiCardSkeleton />
          <KpiCardSkeleton />
          <KpiCardSkeleton />
          <KpiCardSkeleton />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="h-3.5 w-64 bg-gray-100 rounded animate-pulse mb-4" />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard de Gestión</h1>

      <Tabs tabs={["Resumen General", "Cobertura", "Auditoría y Cambios", "Productividad", "Soporte"]}>

        {/* PESTAÑA 1: Resumen General */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard
              label="Total de Actas Indexadas"
              value={resumen.total_actas}
              icon={<FileText className="w-5 h-5" strokeWidth={2} />}
              hint={`+${resumen.actas_ultima_semana} en los últimos 7 días`}
            />
            <KpiCard
              label="Actas Indexadas este Mes"
              value={resumen.actas_indexadas_este_mes}
              icon={<CalendarDays className="w-5 h-5" strokeWidth={2} />}
              trend={tendenciaMensual}
            />
            <KpiCard
              label="I.E. Distintas Registradas"
              value={resumen.instituciones_educativas_registradas}
              icon={<Building2 className="w-5 h-5" strokeWidth={2} />}
            />
            <KpiCard
              label="Usuarios Activos"
              value={resumen.total_usuarios_activos}
              icon={<UserCheck className="w-5 h-5" strokeWidth={2} />}
            />
          </div>

          <ReportePdfBox />
        </div>

       {/* PESTAÑA 2: Cobertura */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">
              Cobertura de Digitalización por Periodo Lectivo
            </h2>
            <p className="text-xs text-gray-400 mb-3">
              Los periodos con menor cantidad de barras representan archivos físicos pendientes de priorizar.
            </p>
            <CoberturaChart datos={cobertura} />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">
              Distribución por Nivel Educativo
            </h2>
            <p className="text-xs text-gray-400 mb-3">
              Proporción del total de actas indexadas.
            </p>
            <NivelDonutChart datos={distribucionNivel} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-1">
            Tendencia de Indexación — Últimos 30 Días
          </h2>
          <p className="text-xs text-gray-400 mb-3">
            Velocidad reciente de digitalización, útil para detectar si el ritmo de trabajo está subiendo o bajando.
          </p>
          <TendenciaChart datos={tendencia} />
        </div>
      </div>



        {/* PESTAÑA 3: Auditoría y Cambios */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">
              Búsquedas Recientes Sin Resultado
            </h2>
            <p className="text-xs text-gray-400 mb-3">
              Actas que el personal buscó y no se encontraron — posible prioridad de digitalización.
            </p>
            <TableSearchBox value={filtroBusquedas} onChange={setFiltroBusquedas} placeholder="Filtrar por código, periodo, usuario..." />
            {(() => {
              const filtradas = filtrarPorTexto(busquedasFallidas, filtroBusquedas);
              return filtradas.length === 0 ? (
                <p className="text-sm text-gray-500">
                  {busquedasFallidas.length === 0
                    ? "No se han registrado búsquedas sin resultado. Buena señal de cobertura."
                    : "Ningún resultado coincide con el filtro."}
                </p>
              ) : (
                <div className="max-h-80 overflow-y-auto pr-1">
                  {filtradas.map((log, idx) => (
                    <TimelineItem
                      key={log.id}
                      usuario={log.buscado_por}
                      icono={<SearchX className="w-3.5 h-3.5" strokeWidth={2} />}
                      iconoColor="text-amber-500"
                      titulo={
                        <>
                          <span className="font-medium">{log.buscado_por}</span> buscó sin encontrar resultados
                        </>
                      }
                      subtitulo={formatearFiltros(log.filtros)}
                      fecha={log.fecha}
                      esUltimo={idx === filtradas.length - 1}
                    />
                  ))}
                </div>
              );
            })()}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">
              Auditoría de Accesos a Documentos
            </h2>
            <p className="text-xs text-gray-400 mb-3">
              Registro de quién visualizó o imprimió cada acta.
            </p>
            <TableSearchBox value={filtroAccesos} onChange={setFiltroAccesos} placeholder="Filtrar por acta, usuario, acción..." />
            {(() => {
              const filtrados = filtrarPorTexto(accesos, filtroAccesos);
              return filtrados.length === 0 ? (
                <p className="text-sm text-gray-500">
                  {accesos.length === 0 ? "Aún no hay accesos registrados." : "Ningún resultado coincide con el filtro."}
                </p>
              ) : (
                <div className="max-h-80 overflow-y-auto pr-1">
                  {filtrados.map((log, idx) => (
                    <TimelineItem
                      key={log.id}
                      usuario={log.usuario}
                      icono={
                        log.accion === "impresion"
                          ? <Printer className="w-3.5 h-3.5" strokeWidth={2} />
                          : <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                      }
                      iconoColor={log.accion === "impresion" ? "text-violet-500" : "text-ugel-sky"}
                      titulo={
                        <>
                          <span className="font-medium">{log.usuario}</span>{" "}
                          {log.accion === "impresion" ? "imprimió" : "visualizó"} un documento
                        </>
                      }
                      subtitulo={log.acta}
                      fecha={log.fecha}
                      esUltimo={idx === filtrados.length - 1}
                    />
                  ))}
                </div>
              );
            })()}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">Historial de Ediciones</h2>
            <p className="text-xs text-gray-400 mb-3">Correcciones realizadas sobre actas ya indexadas.</p>
            <TableSearchBox value={filtroEdiciones} onChange={setFiltroEdiciones} placeholder="Filtrar por acta o usuario..." />
            {(() => {
              const filtrados = filtrarPorTexto(historialEdiciones, filtroEdiciones);
              return filtrados.length === 0 ? (
                <p className="text-sm text-gray-500">
                  {historialEdiciones.length === 0 ? "Aún no se ha editado ninguna acta." : "Ningún resultado coincide con el filtro."}
                </p>
              ) : (
                <div className="max-h-80 overflow-y-auto pr-1">
                  {filtrados.map((log, idx) => (
                    <EditLogItem key={log.id} log={log} esUltimo={idx === filtrados.length - 1} />
                  ))}
                </div>
              );
            })()}
          </div>
        </div>

        {/* PESTAÑA 4: Productividad */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-1">Productividad de Indexación</h2>
            <p className="text-xs text-gray-400 mb-3">Cantidad de actas indexadas por usuario.</p>
            <TableSearchBox value={filtroProductividad} onChange={setFiltroProductividad} placeholder="Filtrar por usuario..." />
            {(() => {
              const filtrados = filtrarPorTexto(productividad, filtroProductividad);
              if (filtrados.length === 0) {
                return (
                  <p className="text-sm text-gray-500">
                    {productividad.length === 0 ? "Aún no hay datos suficientes." : "Ningún resultado coincide con el filtro."}
                  </p>
                );
              }

              const maximo = Math.max(...productividad.map((p) => p.total_actas));

              return (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {filtrados.map((p, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="w-6 text-center shrink-0">
                        {idx < 3 ? (
                          <Trophy
                            className={`w-4 h-4 mx-auto ${
                              idx === 0 ? "text-amber-500" : idx === 1 ? "text-gray-400" : "text-amber-700"
                            }`}
                            strokeWidth={2}
                          />
                        ) : (
                          <span className="text-xs text-gray-400 font-medium">{idx + 1}</span>
                        )}
                      </div>

                      <AvatarInicial nombre={p.usuario} />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm text-gray-700 truncate">{p.usuario}</p>
                          <p className="text-sm font-semibold text-gray-800 shrink-0 ml-2">{p.total_actas}</p>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-ugel-navy to-ugel-sky rounded-full transition-all"
                            style={{ width: `${(p.total_actas / maximo) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Últimas Actas Indexadas</h2>
            <TableSearchBox value={filtroActividad} onChange={setFiltroActividad} placeholder="Filtrar por código, I.E., usuario..." />
            {(() => {
              const filtrados = filtrarPorTexto(actividad, filtroActividad);
              if (filtrados.length === 0) {
                return (
                  <p className="text-sm text-gray-500">
                    {actividad.length === 0 ? "Aún no hay actividad registrada." : "Ningún resultado coincide con el filtro."}
                  </p>
                );
              }

              return (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left py-2.5 px-3 font-medium text-gray-500 text-xs uppercase tracking-wide rounded-l-lg">Código</th>
                        <th className="text-left py-2.5 px-3 font-medium text-gray-500 text-xs uppercase tracking-wide">I.E.</th>
                        <th className="text-left py-2.5 px-3 font-medium text-gray-500 text-xs uppercase tracking-wide">Nivel</th>
                        <th className="text-left py-2.5 px-3 font-medium text-gray-500 text-xs uppercase tracking-wide">Periodo</th>
                        <th className="text-left py-2.5 px-3 font-medium text-gray-500 text-xs uppercase tracking-wide">Subido por</th>
                        <th className="text-left py-2.5 px-3 font-medium text-gray-500 text-xs uppercase tracking-wide rounded-r-lg">Fecha</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtrados.map((acta) => (
                        <tr key={acta.id} className="hover:bg-gray-50/70 transition">
                          <td className="py-2.5 px-3 font-mono text-xs text-gray-700">{acta.codigo_modular}</td>
                          <td className="py-2.5 px-3 text-gray-700">{acta.nombre_ie}</td>
                          <td className="py-2.5 px-3">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${COLOR_BADGE_NIVEL[acta.nivel_educativo] || "bg-gray-100 text-gray-600"}`}>
                              {acta.nivel_educativo}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-xs text-gray-700">{acta.periodo_lectivo}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <AvatarInicial nombre={acta.subido_por} />
                              <span className="text-gray-700 text-xs">{acta.subido_por}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-xs text-gray-400">{acta.created_at}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        </div>

        {/* PESTAÑA 5: Soporte */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-1">Solicitudes de Soporte</h2>
          <p className="text-xs text-gray-400 mb-3">
            Solicitudes de usuarios registrados y de personas sin sesión activa (ej. contraseña olvidada).
          </p>
          
          <div className="flex items-center justify-between mb-3">
            <TableSearchBox value={filtroSolicitudes} onChange={setFiltroSolicitudes} placeholder="Filtrar por nombre, correo o tipo..." />
          </div>

          <label className="flex items-center gap-2 mb-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={mostrarResueltas}
              onChange={(e) => setMostrarResueltas(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-ugel-navy focus:ring-ugel-sky/40"
            />
            <span className="text-xs text-gray-500">Mostrar también las solicitudes ya resueltas</span>
          </label>

          {(() => {
            const filtradas = filtrarPorTexto(solicitudes, filtroSolicitudes);
            if (filtradas.length === 0) {
              return (
                <p className="text-sm text-gray-500">
                  {solicitudes.length === 0 ? "No hay solicitudes registradas." : "Ningún resultado coincide con el filtro."}
                </p>
              );
            }
            return (
              <div className="grid sm:grid-cols-2 gap-3 max-h-[28rem] overflow-y-auto pr-1">
                {filtradas.map((s) => {
                  const { Icono, color } = ICONO_TIPO[s.tipo] || ICONO_TIPO.otro;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSolicitudEditando(s)}
                      className="text-left bg-gray-50 hover:bg-white border border-gray-100 hover:border-ugel-sky hover:shadow-sm rounded-lg p-4 transition group"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                          <Icono className="w-4 h-4" strokeWidth={2} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-gray-500">{s.tipo_label}</span>
                            <EstadoSolicitudBadge estado={s.estado} />
                          </div>
                          <p className="text-sm text-gray-700 mt-1 line-clamp-2 group-hover:text-ugel-navy transition">
                            {s.mensaje}
                          </p>
                          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-gray-400">
                            <span className="truncate">{s.nombre_contacto}</span>
                            {!s.es_usuario_registrado && (
                              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded shrink-0">
                                SIN SESIÓN
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-400 mt-1">{s.fecha}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })()}

          <Pagination meta={metaSolicitudes} onPageChange={(p) => cargarSolicitudes(p)} />
        </div>

        

      </Tabs>
      {solicitudEditando && (
          <SolicitudGestionModal
            solicitud={solicitudEditando}
            onClose={() => setSolicitudEditando(null)}
            onActualizado={() => {
              setSolicitudEditando(null);
              cargarSolicitudes(metaSolicitudes?.current_page || 1);
            }}
          />
        )}
    </div>
  );
}