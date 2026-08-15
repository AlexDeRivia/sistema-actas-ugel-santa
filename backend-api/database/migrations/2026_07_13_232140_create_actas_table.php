<?php
// database/migrations/xxxx_xx_xx_000001_create_actas_table.php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('actas', function (Blueprint $table) {
            $table->id();

            // --- Metadatos de identificación institucional ---
            $table->string('codigo_modular', 20);
            $table->string('nombre_ie', 255);

            // --- Metadatos académicos ---
            $table->string('periodo_lectivo', 4); // Ej: "2015"
            $table->enum('nivel_educativo', ['Inicial', 'Primaria', 'Secundaria']);
            $table->string('modalidad', 50)->default('EBR'); // EBR, EBA, EBE
            $table->string('grado', 10);   // "1", "2"... o "3ro", según nivel
            $table->string('seccion', 5);  // A, B, C...

            // --- Almacenamiento físico ---
            $table->string('file_path', 500);      // Ruta relativa en storage/
            $table->string('nombre_original_pdf'); // Nombre original del archivo subido
            $table->unsignedBigInteger('file_size')->nullable(); // Tamaño en bytes

            // --- Auditoría (trazabilidad de quién indexó el acta) ---
            $table->foreignId('subido_por_user_id')
                  ->constrained('users')
                  ->onDelete('restrict'); // No permite borrar un usuario con actas asociadas

            $table->timestamps();
            $table->softDeletes(); // Borrado lógico (control de auditoría en entidad pública)

            // --- RESTRICCIÓN CRÍTICA: Llave única compuesta ---
            // Evita duplicidad del mismo salón/periodo para la misma IE
            $table->unique(
                ['codigo_modular', 'periodo_lectivo', 'grado', 'seccion'],
                'uq_acta_salon_periodo' // nombre explícito (útil para manejar la excepción en el backend)
            );

            // --- Índices de búsqueda (Módulo 3: Motor de filtros) ---
            $table->index('codigo_modular');
            $table->index('periodo_lectivo');
            $table->index('nivel_educativo');
            $table->index(['nivel_educativo', 'grado', 'seccion']); // índice compuesto para filtros combinados
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('actas');
    }
};