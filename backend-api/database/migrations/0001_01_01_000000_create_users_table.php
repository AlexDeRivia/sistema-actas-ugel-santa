<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');

            // Rol del usuario dentro del sistema (Admin, Operador, Consultor)
            $table->enum('role', ['administrador', 'operador', 'consultor'])
                  ->default('consultor');

            $table->boolean('is_active')->default(true);

            $table->rememberToken();
            $table->timestamps();

            // Índice para acelerar filtros por rol en el panel de administración
            $table->index('role');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};