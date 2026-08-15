<?php

use App\Models\User;
use App\Models\Acta;

// --- Gestión de Usuarios: SOLO Administrador ---

test('un Administrador SI puede listar usuarios', function () {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)
        ->getJson('/api/users')
        ->assertStatus(200);
});

test('un Operador NO puede listar usuarios', function () {
    $operador = User::factory()->operador()->create();

    $this->actingAs($operador)
        ->getJson('/api/users')
        ->assertStatus(403);
});

test('un Consultor NO puede listar usuarios', function () {
    $consultor = User::factory()->consultor()->create();

    $this->actingAs($consultor)
        ->getJson('/api/users')
        ->assertStatus(403);
});

// --- Indexación de Actas: Administrador y Operador, NO Consultor ---

test('un Operador SI puede acceder al endpoint de indexar actas', function () {
    $operador = User::factory()->operador()->create();

    // No enviamos datos válidos a propósito: solo nos interesa confirmar que
    // el ROL no es rechazado (403). Un 422 de validación es la respuesta esperada aquí,
    // ya que confirma que sí pasó la barrera de autorización y llegó a la validación de datos.
    $this->actingAs($operador)
        ->postJson('/api/actas', [])
        ->assertStatus(422);
});

test('un Consultor NO puede acceder al endpoint de indexar actas', function () {
    $consultor = User::factory()->consultor()->create();

    $this->actingAs($consultor)
        ->postJson('/api/actas', [])
        ->assertStatus(403);
});

// --- Búsqueda de Actas: los 3 roles pueden ---

test('los 3 roles pueden buscar actas', function () {
    foreach (['administrador', 'operador', 'consultor'] as $rol) {
        $user = User::factory()->create(['role' => $rol]);

        $this->actingAs($user)
            ->getJson('/api/actas')
            ->assertStatus(200);
    }
});

// --- Dashboard de gestión: SOLO Administrador ---

test('un Administrador SI puede ver el resumen del Dashboard', function () {
    $admin = User::factory()->administrador()->create();

    $this->actingAs($admin)
        ->getJson('/api/dashboard/resumen')
        ->assertStatus(200);
});

test('un Operador NO puede ver el resumen del Dashboard de gestión', function () {
    $operador = User::factory()->operador()->create();

    $this->actingAs($operador)
        ->getJson('/api/dashboard/resumen')
        ->assertStatus(403);
});

test('un Consultor NO puede ver el resumen del Dashboard de gestión', function () {
    $consultor = User::factory()->consultor()->create();

    $this->actingAs($consultor)
        ->getJson('/api/dashboard/resumen')
        ->assertStatus(403);
});

// --- Cola de trabajo: Administrador y Operador, NO Consultor ---

test('un Consultor NO puede ver la cola de trabajo', function () {
    $consultor = User::factory()->consultor()->create();

    $this->actingAs($consultor)
        ->getJson('/api/dashboard/cola-trabajo')
        ->assertStatus(403);
});

// --- Un usuario sin sesión (invitado) no puede acceder a NADA protegido ---

test('un usuario sin sesión no puede acceder a ninguna ruta protegida', function () {
    $this->getJson('/api/users')->assertStatus(401);
    $this->getJson('/api/actas')->assertStatus(401);
    $this->getJson('/api/dashboard/resumen')->assertStatus(401);
});