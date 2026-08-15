<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Http\Requests\UpdateProfileRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use App\Support\TextoHelper;



class AuthController extends Controller
{
    
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $intentosMaximos = 5;
        $clave = strtolower($credentials['email']) . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($clave, $intentosMaximos)) {
            $segundos = RateLimiter::availableIn($clave);
            return response()->json([
                'message' => "Demasiados intentos fallidos. Intenta nuevamente en {$segundos} segundos.",
                'bloqueado' => true,
                'segundos_espera' => $segundos,
            ], 429);
        }

        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            RateLimiter::hit($clave, 60); // ventana de 60 segundos
            $intentosRestantes = max(0, $intentosMaximos - RateLimiter::attempts($clave));

            if ($intentosRestantes === 0) {
                $segundos = RateLimiter::availableIn($clave);
                return response()->json([
                    'message' => "Demasiados intentos fallidos. Intenta nuevamente en {$segundos} segundos.",
                    'bloqueado' => true,
                    'segundos_espera' => $segundos,
                ], 429);
            }

            return response()->json([
                'message' => "Las credenciales proporcionadas son incorrectas. Te quedan {$intentosRestantes} intento(s).",
                'intentos_restantes' => $intentosRestantes,
            ], 422);
        }

        if (!$user->is_active) {
            return response()->json([
                'message' => 'Esta cuenta se encuentra desactivada. Contacte al administrador.',
            ], 422);
        }

        RateLimiter::clear($clave); // login correcto: reinicia el contador de intentos

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
            ],
        ]);
    }

    /**
     * Devuelve el usuario actualmente autenticado
     */
    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'dni' => $user->dni,
                'telefono' => $user->telefono,
                'cargo' => $user->cargo,
                'created_at' => $user->created_at?->format('d/m/Y'),
            ],
        ]);
    }

    /**
     * Cierra la sesión.
     */
    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Sesión cerrada correctamente.']);
    }


    public function updateProfile(UpdateProfileRequest $request)
    {
       
        $user = $request->user();
        $datos = $request->validated();
        $esAdministrador = $user->role->value === 'administrador';

        // Si se solicitó cambio de contraseña, verificamos la actual antes de aplicar la nueva
        if (!empty($datos['password_nuevo'])) {
            if (!Hash::check($datos['password_actual'], $user->password)) {
                return response()->json([
                    'message' => 'La contraseña actual ingresada es incorrecta.',
                    'errors' => ['password_actual' => ['La contraseña actual no coincide.']],
                ], 422);
            }
            $user->password = Hash::make($datos['password_nuevo']);

            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        if ($esAdministrador) {
            $user->name = TextoHelper::aTitulo($datos['name']);
            $user->email = $datos['email'];
            $user->dni = $datos['dni'] ?? null;
            $user->telefono = $datos['telefono'] ?? null;
            $user->cargo = $datos['cargo'] ?? null;
            
        }

        $user->save();
        
        return response()->json([
            'message' => 'Perfil actualizado correctamente',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'dni' => $user->dni,
                'telefono' => $user->telefono,
                'cargo' => $user->cargo,
                'created_at' => $user->created_at?->format('d/m/Y'),
            ],
        ]);
    }
}