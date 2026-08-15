<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActaResource;
use App\Models\Acta;
use App\Models\SearchLog;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use App\Models\DocumentAccessLog;
use Illuminate\Http\Request; 
use App\Models\ActaEditLog;
use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;

class DashboardController extends Controller
{
    
   public function resumen()
    {
        $inicioMesAnterior = now()->subMonthNoOverflow()->startOfMonth();
        $finMesAnterior = now()->subMonthNoOverflow()->endOfMonth();

        return response()->json([
            'total_actas' => Acta::count(),
            'total_usuarios_activos' => User::where('is_active', true)->count(),
            'actas_indexadas_este_mes' => Acta::whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
            'actas_mes_anterior' => Acta::whereBetween('created_at', [$inicioMesAnterior, $finMesAnterior])->count(),
            'actas_ultima_semana' => Acta::where('created_at', '>=', now()->subDays(7))->count(),
            'instituciones_educativas_registradas' => Acta::distinct('codigo_modular')->count('codigo_modular'),
        ]);
    }

    
    public function actasPorPeriodo()
    {
        $datos = Acta::select('periodo_lectivo', DB::raw('count(*) as total'))
            ->groupBy('periodo_lectivo')
            ->orderBy('periodo_lectivo', 'asc')
            ->get();

        return response()->json($datos);
    }

    
    public function productividadOperadores()
    {
        $datos = Acta::select('subido_por_user_id', DB::raw('count(*) as total'))
            ->groupBy('subido_por_user_id')
            ->orderByDesc('total')
            ->with('subidoPor:id,name')
            ->limit(10)
            ->get()
            ->map(fn($item) => [
                'usuario' => $item->subidoPor?->name ?? 'Usuario eliminado',
                'total_actas' => $item->total,
            ]);

        return response()->json($datos);
    }

    public function actividadReciente()
    {
        $actas = Acta::with('subidoPor:id,name')
            ->latest()
            ->limit(10)
            ->get();

        return ActaResource::collection($actas);
    }

    
   public function busquedasSinResultado()
    {
        $logs = SearchLog::where('resuelto', false) // <-- LÍNEA AGREGADA
            ->with('usuario:id,name')
            ->latest()
            ->limit(15)
            ->get()
            ->map(fn($log) => [
                'id' => $log->id,
                'filtros' => $log->filtros,
                'buscado_por' => $log->usuario?->name ?? 'Usuario eliminado',
                'fecha' => $log->created_at->format('d/m/Y H:i'),
            ]);

        return response()->json($logs);
    }
    
    public function accesosDocumentos()
    {
        $logs = DocumentAccessLog::with(['acta:id,codigo_modular,nombre_ie', 'usuario:id,name'])
            ->latest()
            ->limit(20)
            ->get()
            ->map(fn($log) => [
                'id' => $log->id,
                'acta' => $log->acta ? "{$log->acta->codigo_modular} - {$log->acta->nombre_ie}" : 'Acta eliminada',
                'usuario' => $log->usuario?->name ?? 'Usuario eliminado',
                'accion' => $log->accion,
                'fecha' => $log->created_at->format('d/m/Y H:i'),
            ]);

        return response()->json($logs);
    }
    public function miResumen(Request $request)
    {
        $user = $request->user();

        if ($user->role->value === 'operador') {
            $inicioMesAnterior = now()->subMonthNoOverflow()->startOfMonth();
            $finMesAnterior = now()->subMonthNoOverflow()->endOfMonth();

            return response()->json([
                'rol' => 'operador',
                'total_subidas' => Acta::where('subido_por_user_id', $user->id)->count(),
                'subidas_este_mes' => Acta::where('subido_por_user_id', $user->id)
                    ->whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year)
                    ->count(),
                'subidas_mes_anterior' => Acta::where('subido_por_user_id', $user->id) // <-- NUEVO
                    ->whereBetween('created_at', [$inicioMesAnterior, $finMesAnterior])
                    ->count(),
                'ultimas_subidas' => Acta::where('subido_por_user_id', $user->id)
                    ->latest()
                    ->limit(6)
                    ->get(['id', 'codigo_modular', 'nombre_ie', 'periodo_lectivo', 'grado', 'seccion', 'created_at']), // <-- agregamos grado, seccion
                'cola_trabajo' => SearchLog::where('resuelto', false)
                    ->latest()
                    ->limit(10)
                    ->get()
                    ->map(fn($log) => [
                        'id' => $log->id,
                        'filtros' => $log->filtros,
                        'fecha' => $log->created_at->format('d/m/Y H:i'),
                    ]),
            ]);
        }

        if ($user->role->value === 'consultor') {
            return response()->json([
                'rol' => 'consultor',
                'total_actas_sistema' => Acta::count(),
                'mis_visualizaciones_recientes' => DocumentAccessLog::where('user_id', $user->id)
                    ->where('accion', 'visualizacion')
                    ->with('acta:id,codigo_modular,nombre_ie,periodo_lectivo')
                    ->latest()
                    ->limit(8)
                    ->get()
                    ->filter(fn($log) => $log->acta !== null) // descarta accesos a actas ya eliminadas
                    ->unique('acta_id') // evita chips repetidos si consultó la misma acta varias veces
                    ->take(5)
                    ->values()
                    ->map(fn($log) => [
                        'codigo_modular' => $log->acta->codigo_modular,
                        'nombre_ie' => $log->acta->nombre_ie,
                        'periodo_lectivo' => $log->acta->periodo_lectivo,
                        'fecha' => $log->created_at->format('d/m/Y'),
                    ]),
            ]);
        }

        return response()->json(['rol' => 'administrador']);
    }

    public function colaTrabajoPendiente()
    {
        $logs = SearchLog::where('resuelto', false)
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn($log) => [
                'id' => $log->id,
                'filtros' => $log->filtros,
                'fecha' => $log->created_at->format('d/m/Y H:i'),
            ]);

        return response()->json($logs);
    }

    public function conteoNotificaciones(Request $request)
    {
        $user = $request->user();

        if ($user->role->value === 'consultor') {
            return response()->json(['total' => 0]);
        }

        $total = SearchLog::where('resuelto', false)->count();

        return response()->json(['total' => $total]);
    }
    public function historialEdiciones()
    {
        $logs = ActaEditLog::with(['acta:id,codigo_modular,nombre_ie', 'usuario:id,name'])
            ->latest()
            ->limit(15)
            ->get()
            ->map(fn($log) => [
                'id' => $log->id,
                'acta' => $log->acta ? "{$log->acta->codigo_modular} - {$log->acta->nombre_ie}" : 'Acta eliminada',
                'usuario' => $log->usuario?->name ?? 'Usuario eliminado',
                'accion' => $log->accion,
                'cambios' => $log->cambios,
                'fecha' => $log->created_at->format('d/m/Y H:i'),
            ]);

        return response()->json($logs);
    }

    public function reporteMensualPdf(Request $request)
    {
        $mes = (int) $request->query('mes', now()->month);
        $anio = (int) $request->query('anio', now()->year);

        $actas = Acta::whereMonth('created_at', $mes)
            ->whereYear('created_at', $anio)
            ->with('subidoPor:id,name')
            ->orderBy('nombre_ie')
            ->get();

        Carbon::setLocale('es');

        $rutaLogo = public_path('images/logo-ugel.jpg');
        $logoBase64 = file_exists($rutaLogo)
            ? base64_encode(file_get_contents($rutaLogo))
            : null;

        $pdf = Pdf::loadView('reportes.mensual', [
            'mes' => $mes,
            'anio' => $anio,
            'nombreMes' => ucfirst(Carbon::create($anio, $mes, 1)->monthName),
            'totalActas' => $actas->count(),
            'actas' => $actas,
            'generadoPor' => $request->user()->name,
            'fechaGeneracion' => now()->format('d/m/Y H:i'),
            'logoBase64' => $logoBase64,
        ])->setPaper('a4');

        return $pdf->download("reporte_actas_{$mes}_{$anio}.pdf");
    }

    public function distribucionPorNivel()
    {
        $datos = Acta::select('nivel_educativo', DB::raw('count(*) as total'))
            ->groupBy('nivel_educativo')
            ->get()
            ->map(fn($item) => [
                'nivel' => $item->nivel_educativo->value,
                'total' => $item->total,
            ]);

        return response()->json($datos);
    }


    public function tendenciaIndexacion()
    {
        $fechaInicio = now()->subDays(29)->startOfDay();

        $registros = Acta::where('created_at', '>=', $fechaInicio)
            ->selectRaw('DATE(created_at) as fecha, count(*) as total')
            ->groupBy('fecha')
            ->pluck('total', 'fecha');

        // Rellena TODOS los días del rango, incluso los que no tuvieron actividad (total = 0)
        // — sin esto, el gráfico tendría "huecos" en vez de mostrar días en cero.
        $datos = [];
        for ($i = 0; $i < 30; $i++) {
            $fecha = now()->subDays(29 - $i)->format('Y-m-d');
            $datos[] = [
                'fecha' => now()->subDays(29 - $i)->format('d/m'),
                'total' => $registros[$fecha] ?? 0,
            ];
        }

        return response()->json($datos);
    }


}