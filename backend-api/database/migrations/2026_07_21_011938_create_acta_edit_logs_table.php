<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('acta_edit_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('acta_id')
                  ->constrained('actas')
                  ->restrictOnDelete();

            $table->foreignId('user_id')
                  ->nullable()
                  ->constrained('users')
                  ->nullOnDelete();

            $table->enum('accion', ['metadatos', 'archivo', 'metadatos_y_archivo']);
            $table->json('cambios');

            $table->timestamps();

            $table->index(['acta_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('acta_edit_logs');
    }
};