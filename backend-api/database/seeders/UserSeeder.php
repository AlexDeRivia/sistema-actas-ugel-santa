<?php

namespace Database\Seeders;

use App\Enums\RoleEnum;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Administrador General',
            'email' => 'admin@ugel.gob.pe',
            'password' => Hash::make('password123'),
            'role' => RoleEnum::ADMINISTRADOR,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Operador de Actas',
            'email' => 'operador@ugel.gob.pe',
            'password' => Hash::make('password123'),
            'role' => RoleEnum::OPERADOR,
            'is_active' => true,
        ]);

        User::create([
            'name' => 'Consultor Externo',
            'email' => 'consultor@ugel.gob.pe',
            'password' => Hash::make('password123'),
            'role' => RoleEnum::CONSULTOR,
            'is_active' => true,
        ]);
    }
}