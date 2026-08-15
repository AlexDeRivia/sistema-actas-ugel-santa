<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreActaRequest;
use App\Http\Resources\ActaResource;
use App\Models\Acta;
use App\Services\ActaFileService;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;
use App\Models\SearchLog;
use App\Models\DocumentAccessLog;
use App\Http\Requests\UpdateActaRequest;
use App\Models\ActaEditLog;
use App\Exports\ActasExport;
use Maatwebsite\Excel\Facades\Excel;
use Smalot\PdfParser\Parser as PdfParser;


class ActaController extends Controller
{
    public function __construct(
        private ActaFileService $actaFileService
    ) {}



     public function index(Request $request)
    {
        $filtrosAplicados = array_filter([
            'codigo_modular' => $request->query('codigo_modular'),
            'nombre_ie' => $request->query('nombre_ie'),
            'periodo_lectivo' => $request->query('periodo_lectivo'),
            'nivel_educativo' => $request->query('nivel_educativo'),
            'grado' => $request->query('grado'),
            'seccion' => $request->query('seccion'),
        ]);

        $actas = $this->construirQueryFiltrada($request)
            ->paginate($request->query('per_page', 15));

        if (!empty($filtrosAplicados) && $actas->total() === 0) {
            SearchLog::create([
                'user_id' => $request->user()->id,
                'filtros' => $filtrosAplicados,
                'total_resultados' => 0,
            ]);
        }

        return ActaResource::collection($actas);
    }


    public function ver(Request $request, Acta $acta)
    {
        if (!Storage::disk('local')->exists($acta->file_path)) {
            return response()->json(['message' => 'El archivo no fue encontrado en el servidor.'], 404);
        }

        // Auditoría: registra QUIÉN visualizó QUÉ acta y CUÁNDO
        DocumentAccessLog::create([
            'acta_id' => $acta->id,
            'user_id' => $request->user()->id,
            'accion' => 'visualizacion',
        ]);

        return Storage::disk('local')->response(
            $acta->file_path,
            $acta->nombre_original_pdf,
            ['Content-Type' => 'application/pdf']
        );
    }

    /**
     * Registra la acción de impresión (llamado desde el frontend justo antes de imprimir).
     * No sirve el archivo aquí — solo deja la constancia de auditoría.
     */
    public function registrarImpresion(Request $request, Acta $acta)
    {
        DocumentAccessLog::create([
            'acta_id' => $acta->id,
            'user_id' => $request->user()->id,
            'accion' => 'impresion',
        ]);

        return response()->json(['message' => 'Impresión registrada.']);
    }

    public function store(StoreActaRequest $request)
    {
        $datosValidados = $request->validated();

        // Usamos una transacción: si falla el registro en BD después de guardar el archivo,
        // podríamos revertir. Lo manejamos con try/catch para poder limpiar el archivo huérfano.
        DB::beginTransaction();

        try {
            // 1. Guardar el archivo físico primero
            $archivoInfo = $this->actaFileService->guardar(
                $request->file('archivo_pdf'),
                $datosValidados
            );

            // 2. Crear el registro en BD
            $acta = Acta::create([
                ...$datosValidados,
                'file_path' => $archivoInfo['file_path'],
                'nombre_original_pdf' => $archivoInfo['nombre_original'],
                'file_size' => $archivoInfo['file_size'],
                'subido_por_user_id' => $request->user()->id,
            ]);

            DB::commit();

            $logsPendientes = SearchLog::where('resuelto', false)->get();

            foreach ($logsPendientes as $log) {
                $coincideConTodos = true;

                foreach ($log->filtros as $campo => $valorBuscado) {
                    if ($campo === 'nombre_ie') {
                        // El nombre se buscó con "like" (coincidencia parcial), así que se compara igual
                        if (stripos($acta->nombre_ie, $valorBuscado) === false) {
                            $coincideConTodos = false;
                            break;
                        }
                        continue;
                    }

                    $valorActa = $acta->{$campo} ?? null;

                    if ((string) $valorActa !== (string) $valorBuscado) {
                        $coincideConTodos = false;
                        break;
                    }
                }

                if ($coincideConTodos) {
                    $log->update(['resuelto' => true]);
                }
            }
            

            return response()->json([
                'message' => 'Acta indexada correctamente.',
                'acta' => new ActaResource($acta),
            ], 201);

            return response()->json([
                'message' => 'Acta indexada correctamente.',
                'acta' => new ActaResource($acta),
            ], 201);

        } catch (QueryException $e) {
            DB::rollBack();

            // Si el archivo ya se guardó pero la BD falló, lo eliminamos para no dejar huérfanos
            if (isset($archivoInfo['file_path'])) {
                $this->actaFileService->eliminar($archivoInfo['file_path']);
            }

            // Código 23000 indica violación de restricción de llave única (duplicado) - independientemente de la base de datos (MySQL, PostgreSQL, etc.)
            if ($e->errorInfo[0] === '23000') {
                return response()->json([
                    'message' => 'Ya existe un acta registrada para este código modular, periodo, grado y sección.',
                    'errors' => [
                        'duplicado' => ['Esta combinación de aula ya fue indexada previamente.']
                    ],
                ], 422);
            }

            // Cualquier otro error de BD no previsto
            return response()->json([
                'message' => 'Ocurrió un error al guardar el acta en la base de datos.',
            ], 500);

        } catch (\Exception $e) {
            DB::rollBack();

            if (isset($archivoInfo['file_path'])) {
                $this->actaFileService->eliminar($archivoInfo['file_path']);
            }

            return response()->json([
                'message' => 'Ocurrió un error inesperado al procesar el archivo.',
            ], 500);
        }
    }

 
    public function buscarInstituciones(Request $request)
    {
        $termino = $request->query('q', '');

        if (strlen($termino) < 2) {
            return response()->json([]);
        }

        $resultados = Acta::select('nombre_ie')
            ->where('nombre_ie', 'like', "%{$termino}%")
            ->distinct()
            ->limit(8)
            ->get();

        return response()->json($resultados);
    }


    public function update(UpdateActaRequest $request, Acta $acta)
    {
        $datosValidados = $request->validated();
        $huboReemplazoArchivo = $request->hasFile('archivo_pdf');

        // Capturamos el estado ANTES de modificar, para poder calcular el diff después
        $valoresAnteriores = [
            'codigo_modular' => $acta->codigo_modular,
            'nombre_ie' => $acta->nombre_ie,
            'periodo_lectivo' => $acta->periodo_lectivo,
            'nivel_educativo' => $acta->nivel_educativo->value, // <-- ->value
            'modalidad' => $acta->modalidad->value,             // <-- ->value
            'grado' => $acta->grado,
            'seccion' => $acta->seccion,
        ];

        DB::beginTransaction();

        try {
            if ($huboReemplazoArchivo) {
                $archivoInfo = $this->actaFileService->reemplazar(
                    $request->file('archivo_pdf'),
                    $datosValidados,
                    $acta->file_path
                );

                $acta->file_path = $archivoInfo['file_path'];
                $acta->nombre_original_pdf = $archivoInfo['nombre_original'];
                $acta->file_size = $archivoInfo['file_size'];
            }

            $acta->fill($datosValidados);
            $acta->save();

            // Calcula qué campos cambiaron realmente (compara antes vs después)
            $cambios = [];
            foreach ($valoresAnteriores as $campo => $valorAnterior) {
                $valorNuevo = (string) $datosValidados[$campo];
                if ((string) $valorAnterior !== $valorNuevo) {
                    $cambios[$campo] = ['anterior' => $valorAnterior, 'nuevo' => $valorNuevo];
                }
            }

            // Solo registramos el log si realmente hubo algún cambio (metadatos o archivo)
            \Log::info('DIFF calculado: ' . var_export($cambios, true));
            if (!empty($cambios) || $huboReemplazoArchivo) {
                $accion = match (true) {
                    $huboReemplazoArchivo && !empty($cambios) => 'metadatos_y_archivo',
                    $huboReemplazoArchivo => 'archivo',
                    default => 'metadatos',
                };

                ActaEditLog::create([
                    'acta_id' => $acta->id,
                    'user_id' => $request->user()->id,
                    'accion' => $accion,
                    'cambios' => $cambios,
                ]);
            }

            DB::commit();

            return response()->json([
                'message' => 'Acta actualizada correctamente.',
                'acta' => new ActaResource($acta->fresh()),
            ]);

        } catch (QueryException $e) {
            DB::rollBack();

            if (isset($archivoInfo['file_path'])) {
                $this->actaFileService->eliminar($archivoInfo['file_path']);
            }

            if ($e->errorInfo[0] === '23000') {
                return response()->json([
                    'message' => 'Ya existe otra acta registrada con este código modular, periodo, grado y sección.',
                    'errors' => ['duplicado' => ['Esta combinación de aula ya está en uso por otra acta.']],
                ], 422);
            }

            return response()->json(['message' => 'Ocurrió un error al actualizar el acta.'], 500);

        } catch (\Exception $e) {
            DB::rollBack();

            if (isset($archivoInfo['file_path'])) {
                $this->actaFileService->eliminar($archivoInfo['file_path']);
            }

            return response()->json(['message' => 'Ocurrió un error inesperado al procesar el archivo.'], 500);
        }
    }
    
    public function misRecientes(Request $request)
    {
        $actas = Acta::where('subido_por_user_id', $request->user()->id)
            ->latest()
            ->limit(5)
            ->get(['id', 'codigo_modular', 'nombre_ie', 'periodo_lectivo', 'grado', 'seccion', 'created_at']);

        return response()->json($actas);
    }
    
    private function construirQueryFiltrada(Request $request)
    {
        return Acta::query()
            ->with('subidoPor:id,name')
            ->filtrarPorCodigoModular($request->query('codigo_modular'))
            ->filtrarPorPeriodo($request->query('periodo_lectivo'))
            ->filtrarPorNivel($request->query('nivel_educativo'))
            ->when($request->filled('grado'), fn($q) => $q->where('grado', $request->query('grado')))
            ->when($request->filled('seccion'), fn($q) => $q->where('seccion', $request->query('seccion')))
            ->when($request->filled('nombre_ie'), fn($q) => $q->where('nombre_ie', 'like', '%' . $request->query('nombre_ie') . '%'))
            ->orderBy('periodo_lectivo', 'desc')
            ->orderBy('nombre_ie');
    }
    
    public function exportarExcel(Request $request)
    {
        $query = $this->construirQueryFiltrada($request);
        $nombreArchivo = 'actas_ugel_' . now()->format('Y-m-d_His') . '.xlsx';

        return Excel::download(new ActasExport($query), $nombreArchivo);
    }


    public function extraerDatos(Request $request)
    {
        $request->validate([
            'archivo_pdf' => ['required', 'file', 'mimes:pdf', 'max:10240'],
        ]);

        $datos = [
            'nombre_ie' => null,
            'codigo_modular' => null,
            'periodo_lectivo' => null,
            'nivel_educativo' => null,
            'modalidad' => null,
            'grado' => null,
            'seccion' => null,
        ];

        try {
            $parser = new PdfParser();
            $pdf = $parser->parseFile($request->file('archivo_pdf')->getRealPath());
            $texto = $pdf->getText();
        } catch (\Exception $e) {
            // No es un error del sistema: simplemente este PDF no tiene texto legible (ej. escaneo antiguo)
            return response()->json([
                'message' => 'No se pudo leer texto en este PDF (probablemente es un documento escaneado). Completa los datos manualmente.',
                'datos' => $datos,
            ]);
        }

        // Nivel educativo + Modalidad + Periodo lectivo (aparecen juntos en el título del acta)
        if (preg_match('/NIVEL DE EDUCACI[OÓ]N\s+(INICIAL|PRIMARIA|SECUNDARIA)\s+(EBR|EBA|EBE|EAD)\s*-\s*(\d{4})/ui', $texto, $m)) {
            $datos['nivel_educativo'] = ucfirst(strtolower($m[1]));
            $datos['modalidad'] = strtoupper($m[2]);
            $datos['periodo_lectivo'] = $m[3];
        }

        // Código Modular (los dígitos suelen venir separados por espacios en las celdas del PDF)
        if (preg_match('/C[oó]digo Modular\s*([\d\s]{6,25})/ui', $texto, $m)) {
            $codigoLimpio = preg_replace('/\s+/', '', $m[1]);
            $datos['codigo_modular'] = substr($codigoLimpio, 0, 7);
        }

        // Nombre de la Institución Educativa
        if (preg_match('/N[uú]mero y\/o Nombre\s*(.+?)(?:C[oó]digo Modular|Resoluci[oó]n)/uis', $texto, $m)) {
            $datos['nombre_ie'] = trim(preg_replace('/\s+/', ' ', $m[1]));
        }

        // Modalidad, Grado y Sección (suelen venir en la misma línea de la tabla)
        if (preg_match('/Modalidad\s*(?:\(\d+\))?\s*(EBR|EBA|EBE|EAD)\s*Grado\s*(?:\(\d+\))?\s*(\d+)\s*Secci[oó]n\s*(?:\(\d+\))?\s*([A-Za-z\-])/ui', $texto, $m)) {
            $datos['modalidad'] = $datos['modalidad'] ?? strtoupper($m[1]);
            $datos['grado'] = $m[2];
            $datos['seccion'] = strtoupper($m[3]);
        }

        return response()->json([
            'message' => 'Datos extraídos. Verifica que sean correctos antes de indexar.',
            'datos' => $datos,
        ]);
    }



}