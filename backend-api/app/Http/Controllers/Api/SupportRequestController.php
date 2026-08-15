<?php

namespace App\Http\Controllers\Api;

use App\Enums\EstadoSolicitudEnum;
use App\Enums\TipoSolicitudEnum;
use App\Http\Controllers\Controller;
use App\Models\SupportRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class SupportRequestController extends Controller
{
    /**
     * Crea una solicitud de soporte. Accesible CON o SIN sesión activa:
     * - Si hay sesión, se asocia automáticamente al usuario autenticado.
     * - Si no hay sesión (ej. "olvidé mi contraseña"), se exige nombre y correo
     *   para que el Administrador pueda identificar y contactar a la persona.
     */
    public function store(Request $request)
    {
        $user = Auth::guard('web')->user();

        $validated = $request->validate([
            'tipo' => ['required', Rule::in(TipoSolicitudEnum::values())],
            'mensaje' => ['required', 'string', 'max:1000'],
            'nombre_contacto' => [$user ? 'nullable' : 'required', 'string', 'max:255'],
            'email_contacto' => [$user ? 'nullable' : 'required', 'email', 'max:255'],
        ]);

        SupportRequest::create([
            'user_id' => $user?->id,
            'nombre_contacto' => $user ? $user->name : $validated['nombre_contacto'],
            'email_contacto' => $user ? $user->email : $validated['email_contacto'],
            'tipo' => $validated['tipo'],
            'mensaje' => $validated['mensaje'],
            'estado' => EstadoSolicitudEnum::PENDIENTE->value,
        ]);

        return response()->json([
            'message' => 'Tu solicitud fue registrada. El Administrador la revisará pronto.',
        ], 201);
    }

    /**
     * Listado para el Administrador: pendientes primero, luego las demás por fecha.
     */
    public function index(Request $request)
    {
         $query = SupportRequest::with('atendidoPor:id,name')
            ->orderByRaw("FIELD(estado, 'pendiente', 'en_proceso', 'resuelto')")
            ->latest();

        if ($request->filled('estado')) {
            $query->where('estado', $request->query('estado'));
        } elseif (!$request->boolean('incluir_resueltas')) {
            // Por defecto, oculta las resueltas para no saturar la vista con historial viejo
            $query->where('estado', '!=', 'resuelto');
        }

        $solicitudes = $query->paginate($request->query('per_page', 10));

        $solicitudes->getCollection()->transform(fn($s) => [
            'id' => $s->id,
            'nombre_contacto' => $s->nombre_contacto,
            'email_contacto' => $s->email_contacto,
            'tipo' => $s->tipo->value,
            'tipo_label' => $s->tipo->label(),
            'mensaje' => $s->mensaje,
            'estado' => $s->estado->value,
            'nota_admin' => $s->nota_admin,
            'atendido_por' => $s->atendidoPor?->name,
            'es_usuario_registrado' => $s->user_id !== null,
            'fecha' => $s->created_at->format('d/m/Y H:i'),
        ]);

        return response()->json($solicitudes);
    }

    /**
     * Actualiza el estado de una solicitud (flujo: pendiente -> en_proceso -> resuelto).
     */
    public function actualizarEstado(Request $request, SupportRequest $supportRequest)
    {
        $validated = $request->validate([
            'estado' => ['required', Rule::in(EstadoSolicitudEnum::values())],
            'nota_admin' => ['nullable', 'string', 'max:1000'],
        ]);

        $supportRequest->update([
            'estado' => $validated['estado'],
            'nota_admin' => $validated['nota_admin'] ?? $supportRequest->nota_admin,
            'atendido_por_user_id' => $request->user()->id,
        ]);

        return response()->json(['message' => 'Solicitud actualizada correctamente.']);
    }

    /**
     * Conteo de solicitudes pendientes, para mostrar en el Dashboard.
     */
    public function conteoPendientes()
    {
        return response()->json([
            'total' => SupportRequest::where('estado', 'pendiente')->count(),
        ]);
    }
}