<?php

namespace App\Enums;

enum TipoSolicitudEnum: string
{
    case CONTRASENA = 'contrasena';
    case DATOS_PERSONALES = 'datos_personales';
    case CONSULTA_ACTAS = 'consulta_actas';
    case OTRO = 'otro';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function label(): string
    {
        return match ($this) {
            self::CONTRASENA => 'Olvidé mi contraseña',
            self::DATOS_PERSONALES => 'Actualizar mis datos personales',
            self::CONSULTA_ACTAS => 'Consulta sobre una acta',
            self::OTRO => 'Otro',
        };
    }
}