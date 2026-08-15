<?php

use App\Models\User;
use App\Enums\RoleEnum;
use Illuminate\Support\Facades\Hash;

test('un usuario puede iniciar sesión con credenciales correctas', function () {
    $user = User::factory()->create([
        'email' => 'admin@ugel.gob.pe',
        'password' => Hash::make('Password123!'),
        'role' => RoleEnum::ADMINISTRADOR,
        'is_active' => true,
    ]);

    $response = $this->postJson('/api/login', [
        'email' => 'admin@ugel.gob.pe',
        'password' => 'Password123!',
    ]);

    $response->assertStatus(200)
        ->assertJsonPath('user.email', 'admin@ugel.gob.pe')
        ->assertJsonPath('user.role', 'administrador');

    $this->assertAuthenticatedAs($user);
});

test('un usuario NO puede iniciar sesión con contraseña incorrecta', function () {
    User::factory()->create([
        'email' => 'admin@ugel.gob.pe',
        'password' => Hash::make('Password123!'),
    ]);

    $response = $this->postJson('/api/login', [
        'email' => 'admin@ugel.gob.pe',
        'password' => 'ClaveIncorrecta',
    ]);

    $response->assertStatus(422);
    $this->assertGuest();
});

test('una cuenta desactivada NO puede iniciar sesión', function () {
    User::factory()->create([
        'email' => 'inactivo@ugel.gob.pe',
        'password' => Hash::make('Password123!'),
        'is_active' => false,
    ]);

    $response = $this->postJson('/api/login', [
        'email' => 'inactivo@ugel.gob.pe',
        'password' => 'Password123!',
    ]);

    $response->assertStatus(422);
    $this->assertGuest();
});

test('un usuario autenticado puede cerrar sesión', function () {
    $user = User::factory()->create([
        'password' => Hash::make('Password123!'),
    ]);

    $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'Password123!',
    ])->assertStatus(200);

    $this->assertTrue(auth('web')->check());

    $this->postJson('/api/logout')->assertStatus(200);

    $this->assertFalse(auth('web')->check());
});

test('el endpoint /me requiere autenticación', function () {
    $this->getJson('/api/me')->assertStatus(401);
});

test('un usuario autenticado puede consultar sus propios datos en /me', function () {
    $user = User::factory()->create(['role' => RoleEnum::OPERADOR]);

    $this->actingAs($user)
        ->getJson('/api/me')
        ->assertStatus(200)
        ->assertJsonPath('user.role', 'operador');
});

test('despues de 5 intentos fallidos de login, se bloquea temporalmente', function () {
    User::factory()->create(['email' => 'admin@ugel.gob.pe', 'password' => Hash::make('Password123!')]);

    for ($i = 0; $i < 5; $i++) {
        $this->postJson('/api/login', [
            'email' => 'admin@ugel.gob.pe',
            'password' => 'ClaveMala',
        ]);
    }

    $response = $this->postJson('/api/login', [
        'email' => 'admin@ugel.gob.pe',
        'password' => 'ClaveMala',
    ]);

    $response->assertStatus(429);
});