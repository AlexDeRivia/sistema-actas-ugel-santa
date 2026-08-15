<?php

use App\Models\User;
use App\Models\Acta;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local'); // evita que los tests escriban PDFs reales en tu disco
    $this->operador = User::factory()->operador()->create();
});

function datosActaValidos(array $overrides = []): array
{
    return array_merge([
        'codigo_modular' => '0470420',
        'nombre_ie' => 'I.E. Prueba Unitaria',
        'periodo_lectivo' => '2024',
        'nivel_educativo' => 'Primaria',
        'modalidad' => 'EBR',
        'grado' => '3',
        'seccion' => 'A',
        'archivo_pdf' => UploadedFile::fake()->create('acta.pdf', 500, 'application/pdf'),
    ], $overrides);
}

// --- Llave única compuesta ---

test('se puede indexar un acta con datos válidos', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos())
        ->assertStatus(201);

    $this->assertDatabaseHas('actas', [
        'codigo_modular' => '0470420',
        'periodo_lectivo' => '2024',
        'grado' => '3',
        'seccion' => 'A',
    ]);
});

test('NO se puede indexar dos actas con la misma llave única compuesta', function () {
    // Primera acta: debe pasar
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos())
        ->assertStatus(201);

    // Segunda acta: MISMO codigo_modular + periodo + grado + seccion, pero distinto nombre_ie
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['nombre_ie' => 'Otro Nombre Cualquiera']))
        ->assertStatus(422)
        ->assertJsonPath('message', fn ($msg) => str_contains($msg, 'Ya existe'));

    // Confirma que solo hay 1 registro en la base de datos, no 2
    $this->assertDatabaseCount('actas', 1);
});

test('SI se puede indexar la misma acta con distinto periodo_lectivo (no es duplicado)', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['periodo_lectivo' => '2023']))
        ->assertStatus(201);

    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['periodo_lectivo' => '2024']))
        ->assertStatus(201);

    $this->assertDatabaseCount('actas', 2);
});

// --- Validación de Grado según Nivel Educativo (reglas EBR) ---

test('grado 6 es válido para Primaria', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['nivel_educativo' => 'Primaria', 'grado' => '6']))
        ->assertStatus(201);
});

test('grado 6 NO es válido para Secundaria', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['nivel_educativo' => 'Secundaria', 'grado' => '6']))
        ->assertStatus(422)
        ->assertJsonValidationErrors('grado');
});

test('grado 5 años es válido para Inicial, pero grado 1 NO', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['nivel_educativo' => 'Inicial', 'grado' => '5']))
        ->assertStatus(201);

    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos([
            'nivel_educativo' => 'Inicial', 'grado' => '1', 'seccion' => 'B',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors('grado');
});

// --- Validación de Grado según Modalidad EBA (reglas especiales que investigamos) ---

test('EBA con nivel Primaria acepta grados 1 a 3 (ciclos Inicial e Intermedio)', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos([
            'nivel_educativo' => 'Primaria', 'modalidad' => 'EBA', 'grado' => '3',
        ]))
        ->assertStatus(201);
});

test('EBA con nivel Primaria RECHAZA grado 4 (excede los ciclos válidos)', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos([
            'nivel_educativo' => 'Primaria', 'modalidad' => 'EBA', 'grado' => '4',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors('grado');
});

test('EBA con nivel Inicial es RECHAZADO por completo (EBA no aplica a Inicial)', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos([
            'nivel_educativo' => 'Inicial', 'modalidad' => 'EBA', 'grado' => '3',
        ]))
        ->assertStatus(422)
        ->assertJsonValidationErrors('grado');
});

// --- Formato del código modular ---

test('código modular con letras es rechazado', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['codigo_modular' => 'ABC1234']))
        ->assertStatus(422)
        ->assertJsonValidationErrors('codigo_modular');
});

test('código modular de más de 7 dígitos es rechazado', function () {
    $this->actingAs($this->operador)
        ->postJson('/api/actas', datosActaValidos(['codigo_modular' => '123456789']))
        ->assertStatus(422)
        ->assertJsonValidationErrors('codigo_modular');
});