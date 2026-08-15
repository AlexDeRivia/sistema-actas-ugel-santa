<?php

namespace App\Enums;

enum ModalidadEnum: string
{
    case EBR = 'EBR';
    case EBE = 'EBE';
    case EBA = 'EBA';
    case EAD = 'EAD';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function label(): string
    {
        return match($this) {
            self::EBR => 'Educación Básica Regular',
            self::EBE => 'Educación Básica Especial',
            self::EBA => 'Educación Básica Alternativa',
            self::EAD => 'Educación a Distancia',
        };
    }
}