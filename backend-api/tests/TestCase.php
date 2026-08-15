<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Simula que toda petición de prueba viene del frontend confiable (React),
        // para que Sanctum active correctamente el middleware de sesión —
        // sin esto, cualquier test que dependa de sesión (login, logout, rutas
        // protegidas) fallaría con "Session store not set on request".
        $this->withHeader('Referer', 'http://localhost');
    }
}