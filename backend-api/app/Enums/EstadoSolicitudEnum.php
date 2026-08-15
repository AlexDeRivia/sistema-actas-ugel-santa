<?php

namespace App\Enums;

enum EstadoSolicitudEnum: string
{
    case PENDIENTE = 'pendiente';
    case EN_PROCESO = 'en_proceso';
    case RESUELTO = 'resuelto';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}