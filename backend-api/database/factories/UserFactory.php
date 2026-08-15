<?php

namespace Database\Factories;

use App\Enums\RoleEnum;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{

    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'role' => RoleEnum::CONSULTOR, // <-- NUEVO: explícito, no depende del default de la BD
            'is_active' => true,           // <-- NUEVO: explícito
        ];
    }


    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

 
    public function administrador(): static
    {
        return $this->state(fn (array $attributes) => ['role' => RoleEnum::ADMINISTRADOR]);
    }

    public function operador(): static
    {
        return $this->state(fn (array $attributes) => ['role' => RoleEnum::OPERADOR]);
    }

    public function consultor(): static
    {
        return $this->state(fn (array $attributes) => ['role' => RoleEnum::CONSULTOR]);
    }

    public function inactivo(): static
    {
        return $this->state(fn (array $attributes) => ['is_active' => false]);
    }
}