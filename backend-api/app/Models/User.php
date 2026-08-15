<?php

namespace App\Models;

use App\Enums\RoleEnum;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'is_active',
        'dni',
        'cargo',
        'telefono',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => RoleEnum::class, // Laravel castea automáticamente el string de BD al Enum de PHP
            'is_active' => 'boolean',
        ];
    }

    // --- Relaciones ---
    public function actasSubidas()
    {
        return $this->hasMany(Acta::class, 'subido_por_user_id');
    }

    // --- Helpers de autorización (usados en Policies/Middleware) ---
    public function isAdmin(): bool
    {
        return $this->role === RoleEnum::ADMINISTRADOR;
    }

    public function isOperador(): bool
    {
        return $this->role === RoleEnum::OPERADOR;
    }
}