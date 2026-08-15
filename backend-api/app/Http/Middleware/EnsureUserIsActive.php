<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsActive
{
    /**
     * Verifica en CADA petición autenticada que el usuario siga activo.
     * Cubre el caso donde un Administrador desactiva a alguien que ya
     * tiene una sesión abierta: se le expulsa en la siguiente petición,
     * no solo en su próximo intento de login.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && !$user->is_active) {
            $request->session()->invalidate();

            return response()->json([
                'message' => 'Tu cuenta ha sido desactivada. Contacta al administrador.',
            ], 401);
        }

        return $next($request);
    }
}