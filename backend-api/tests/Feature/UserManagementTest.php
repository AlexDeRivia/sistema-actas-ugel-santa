<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('un Administrador puede crear un usuario nuevo', function () {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)->postJson('/api/users', [
        'name' => 'juan perez',
        'email' => 'juan.perez@ugel.gob.pe',
        'password' => 'Password123!',
        'role' => 'operador',
    ])->assertStatus(201);

    // Confirma que el nombre quedó normalizado a formato Título
    $this->assertDatabaseHas('users', [
        'email' => 'juan.perez@ugel.gob.pe',
        'name' => 'Juan Perez',
    ]);
});

test('NO se puede crear un usuario con un email ya existente', function () {
    $admin = User::factory()->administrador()->create();
    User::factory()->create(['email' => 'repetido@ugel.gob.pe']);

    $this->actingAs($admin)->postJson('/api/users', [
        'name' => 'Otro Usuario',
        'email' => 'repetido@ugel.gob.pe',
        'password' => 'Password123!',
        'role' => 'consultor',
    ])->assertStatus(422)->assertJsonValidationErrors('email');
});

test('una contraseña débil es rechazada al crear un usuario', function () {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)->postJson('/api/users', [
        'name' => 'Usuario Prueba',
        'email' => 'prueba@ugel.gob.pe',
        'password' => 'abc123', // sin mayúscula ni carácter especial
        'role' => 'consultor',
    ])->assertStatus(422)->assertJsonValidationErrors('password');
});

test('editar un usuario sin cambiar su DNI NO produce error de duplicado', function () {
    $admin = User::factory()->administrador()->create();
    $usuario = User::factory()->create(['dni' => '12345678']);

    $this->actingAs($admin)->putJson("/api/users/{$usuario->id}", [
        'name' => $usuario->name,
        'email' => $usuario->email,
        'dni' => '12345678', // el mismo DNI que ya tenía
        'role' => $usuario->role->value,
        'is_active' => true,
    ])->assertStatus(200);
});

test('un Administrador NO puede desactivar su propia cuenta', function () {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)
        ->deleteJson("/api/users/{$admin->id}")
        ->assertStatus(422);

    $this->assertDatabaseHas('users', ['id' => $admin->id, 'is_active' => true]);
});

test('desactivar y luego reactivar un usuario funciona correctamente', function () {
    $admin = User::factory()->administrador()->create();
    $usuario = User::factory()->create(['is_active' => true]);

    $this->actingAs($admin)
        ->deleteJson("/api/users/{$usuario->id}")
        ->assertStatus(200);
    $this->assertDatabaseHas('users', ['id' => $usuario->id, 'is_active' => false]);

    $this->actingAs($admin)
        ->patchJson("/api/users/{$usuario->id}/reactivar")
        ->assertStatus(200);
    $this->assertDatabaseHas('users', ['id' => $usuario->id, 'is_active' => true]);
});

test('un usuario desactivado NO puede iniciar sesión', function () {
    $usuario = User::factory()->create([
        'password' => Hash::make('Password123!'),
        'is_active' => false,
    ]);

    $this->postJson('/api/login', [
        'email' => $usuario->email,
        'password' => 'Password123!',
    ])->assertStatus(422);
});