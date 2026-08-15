<?php

use App\Models\User;
use App\Models\Acta;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
});

test('visualizar un acta registra un log de auditoría', function () {
    $consultor = User::factory()->consultor()->create();
    $acta = Acta::factory()->create();
    Storage::disk('local')->put($acta->file_path, 'contenido-pdf-simulado');

    $this->actingAs($consultor)->getJson("/api/actas/{$acta->id}/ver");

    $this->assertDatabaseHas('document_access_logs', [
        'acta_id' => $acta->id,
        'user_id' => $consultor->id,
        'accion' => 'visualizacion',
    ]);
});

test('editar un acta registra el cambio exacto en el historial de ediciones', function () {
    $operador = User::factory()->operador()->create();
    $acta = Acta::factory()->create(['seccion' => 'A']);

    $this->actingAs($operador)->putJson("/api/actas/{$acta->id}", [
        'codigo_modular' => $acta->codigo_modular,
        'nombre_ie' => $acta->nombre_ie,
        'periodo_lectivo' => $acta->periodo_lectivo,
        'nivel_educativo' => $acta->nivel_educativo->value,
        'modalidad' => $acta->modalidad->value,
        'grado' => $acta->grado,
        'seccion' => 'B', // cambio real
    ])->assertStatus(200);

    $this->assertDatabaseHas('acta_edit_logs', [
        'acta_id' => $acta->id,
        'user_id' => $operador->id,
        'accion' => 'metadatos',
    ]);

    $log = \App\Models\ActaEditLog::where('acta_id', $acta->id)->first();
    expect($log->cambios)->toHaveKey('seccion');
    expect($log->cambios['seccion']['anterior'])->toBe('A');
    expect($log->cambios['seccion']['nuevo'])->toBe('B');
});

test('editar un acta SIN cambios reales NO genera un log', function () {
    $operador = User::factory()->operador()->create();
    $acta = Acta::factory()->create();

    $this->actingAs($operador)->putJson("/api/actas/{$acta->id}", [
        'codigo_modular' => $acta->codigo_modular,
        'nombre_ie' => $acta->nombre_ie,
        'periodo_lectivo' => $acta->periodo_lectivo,
        'nivel_educativo' => $acta->nivel_educativo->value,
        'modalidad' => $acta->modalidad->value,
        'grado' => $acta->grado,
        'seccion' => $acta->seccion, // sin cambios
    ])->assertStatus(200);

    $this->assertDatabaseCount('acta_edit_logs', 0);
});

test('una busqueda sin resultado queda registrada en el log', function () {
    $consultor = User::factory()->consultor()->create();

    $this->actingAs($consultor)
        ->getJson('/api/actas?codigo_modular=9999999')
        ->assertStatus(200);

    $this->assertDatabaseHas('search_logs', [
        'resuelto' => false,
    ]);
});

test('indexar el acta solicitada resuelve automáticamente la búsqueda pendiente', function () {
    $consultor = User::factory()->consultor()->create();
    $operador = User::factory()->operador()->create();

    // Alguien busca y no encuentra
    $this->actingAs($consultor)
        ->getJson('/api/actas?codigo_modular=0470420&periodo_lectivo=2024');

    $this->assertDatabaseHas('search_logs', ['resuelto' => false]);

    // El Operador indexa exactamente esa acta
    $this->actingAs($operador)->postJson('/api/actas', [
        'codigo_modular' => '0470420',
        'nombre_ie' => 'I.E. Recien Indexada',
        'periodo_lectivo' => '2024',
        'nivel_educativo' => 'Primaria',
        'modalidad' => 'EBR',
        'grado' => '3',
        'seccion' => 'A',
        'archivo_pdf' => UploadedFile::fake()->create('acta.pdf', 500, 'application/pdf'),
    ])->assertStatus(201);

    // La búsqueda pendiente ya debe estar resuelta
    $this->assertDatabaseHas('search_logs', ['resuelto' => true]);
});