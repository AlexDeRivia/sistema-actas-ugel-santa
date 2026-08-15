<?php

namespace App\Enums;

enum NivelEducativoEnum: string
{
    case INICIAL = 'Inicial';
    case PRIMARIA = 'Primaria';
    case SECUNDARIA = 'Secundaria';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}