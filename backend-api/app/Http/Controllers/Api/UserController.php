<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Support\TextoHelper;

class UserController extends Controller
{
    /**
     * Listado de usuarios con búsqueda simple por nombre/email y filtro por rol.
     */
    public function index(Request $request)
    {
        $query = User::query();

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $query->where('role', $request->query('role'));
        }

        $usuarios = $query->orderBy('name')->paginate($request->query('per_page', 10));

        return UserResource::collection($usuarios);
    }

    public function store(StoreUserRequest $request)
    {
        $datos = $request->validated();
        $datos['name'] = TextoHelper::aTitulo($datos['name']);
        $datos['password'] = Hash::make($datos['password']);
        $datos['is_active'] = true;

        $usuario = User::create($datos);

        return response()->json([
            'message' => 'Usuario creado correctamente.',
            'user' => new UserResource($usuario),
        ], 201);
    }

    public function update(UpdateUserRequest $request, User $user)
    {
        $datos = $request->validated();
        $datos['name'] = TextoHelper::aTitulo($datos['name']);

        // Protección: un administrador no puede desactivarse ni degradarse a sí mismo
        // (evita que la última cuenta admin activa se bloquee a sí misma por accidente)
        if ($user->id === $request->user()->id) {
            if (!$datos['is_active']) {
                return response()->json([
                    'message' => 'No puedes desactivar tu propia cuenta.',
                ], 422);
            }
            if ($datos['role'] !== 'administrador') {
                return response()->json([
                    'message' => 'No puedes cambiar tu propio rol de administrador.',
                ], 422);
            }
        }

        // Solo actualiza el password si se envió uno nuevo
        if (!empty($datos['password'])) {
            $datos['password'] = Hash::make($datos['password']);
        } else {
            unset($datos['password']);
        }

        $user->update($datos);

        return response()->json([
            'message' => 'Usuario actualizado correctamente.',
            'user' => new UserResource($user),
        ]);
    }

    /**
     * "Eliminar" un usuario en realidad lo desactiva (is_active = false),
     * nunca lo borramos físicamente por la restricción de integridad con la tabla 'actas'
     * (onDelete: restrict) y por trazabilidad de auditoría institucional.
     */
    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return response()->json([
                'message' => 'No puedes desactivar tu propia cuenta.',
            ], 422);
        }

        $user->update(['is_active' => false]);

        return response()->json([
            'message' => 'Usuario desactivado correctamente.',
        ]);
    }
    
    public function reactivar(Request $request, User $user)
    {
        if ($user->is_active) {
            return response()->json([
                'message' => 'Este usuario ya se encuentra activo.',
            ], 422);
        }

        $user->update(['is_active' => true]);

        return response()->json([
            'message' => 'Usuario reactivado correctamente.',
            'user' => new UserResource($user),
        ]);
    }
}