<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('support_requests', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();

            // Usados solo cuando no hay sesión
            $table->string('nombre_contacto')->nullable();
            $table->string('email_contacto')->nullable();

            $table->enum('tipo', ['contrasena', 'datos_personales', 'consulta_actas', 'otro']);
            $table->text('mensaje');
            $table->enum('estado', ['pendiente', 'en_proceso', 'resuelto'])->default('pendiente');
            $table->text('nota_admin')->nullable();

            $table->foreignId('atendido_por_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->timestamps();

            $table->index(['estado', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('support_requests');
    }
};