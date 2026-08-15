<?php

use App\Http\Controllers\Api\ActaController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SupportRequestController;


Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum', 'active')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/me', [AuthController::class, 'updateProfile']);
    Route::get('/dashboard/mi-resumen', [DashboardController::class, 'miResumen']);
    Route::get('/dashboard/conteo-notificaciones', [DashboardController::class, 'conteoNotificaciones']); 

    Route::get('/actas', [ActaController::class, 'index']);
    Route::get('/actas/{acta}/ver', [ActaController::class, 'ver']);
    Route::post('/actas/{acta}/registrar-impresion', [ActaController::class, 'registrarImpresion']);

    Route::middleware('role:administrador,operador')->group(function () {
        Route::post('/actas', [ActaController::class, 'store']);
        Route::get('/instituciones/buscar', [ActaController::class, 'buscarInstituciones']);
        Route::get('/dashboard/cola-trabajo', [DashboardController::class, 'colaTrabajoPendiente']);
        Route::put('/actas/{acta}', [ActaController::class, 'update']);
        Route::get('/actas/mis-recientes', [ActaController::class, 'misRecientes']);
        Route::get('/actas/exportar', [ActaController::class, 'exportarExcel']);
        Route::post('/actas/extraer-datos', [ActaController::class, 'extraerDatos']);
    });

    Route::middleware('role:administrador')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
        Route::patch('/users/{user}/reactivar', [UserController::class, 'reactivar']);
        Route::get('/solicitudes-soporte', [SupportRequestController::class, 'index']);
        Route::patch('/solicitudes-soporte/{supportRequest}', [SupportRequestController::class, 'actualizarEstado']);
        Route::get('/solicitudes-soporte-conteo', [SupportRequestController::class, 'conteoPendientes']);
        

        // Dashboard: solo el Administrador ve las métricas de gestión
        Route::prefix('dashboard')->group(function () {
            Route::get('/resumen', [DashboardController::class, 'resumen']);
            Route::get('/actas-por-periodo', [DashboardController::class, 'actasPorPeriodo']);
            Route::get('/productividad-operadores', [DashboardController::class, 'productividadOperadores']);
            Route::get('/actividad-reciente', [DashboardController::class, 'actividadReciente']);
            Route::get('/busquedas-sin-resultado', [DashboardController::class, 'busquedasSinResultado']);
            Route::get('/accesos-documentos', [DashboardController::class, 'accesosDocumentos']);
            Route::get('/historial-ediciones', [DashboardController::class, 'historialEdiciones']);
            Route::get('/reporte-mensual-pdf', [DashboardController::class, 'reporteMensualPdf']);
            Route::get('/distribucion-nivel', [DashboardController::class, 'distribucionPorNivel']);
            Route::get('/tendencia-indexacion', [DashboardController::class, 'tendenciaIndexacion']);
        });
    });
});

Route::post('/solicitudes-soporte', [SupportRequestController::class, 'store']);
