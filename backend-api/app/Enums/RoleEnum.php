<?php

namespace App\Enums;

enum RoleEnum: string
{
    case ADMINISTRADOR = 'administrador';
    case OPERADOR = 'operador';
    case CONSULTOR = 'consultor';

    /**
     * Devuelve todos los valores como array plano.
     * Útil para validaciones (Rule::in) y para el seeder.
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Etiqueta legible para mostrar en el frontend si se necesita.
     */
    public function label(): string
    {
        return match($this) {
            self::ADMINISTRADOR => 'Administrador',
            self::OPERADOR => 'Operador',
            self::CONSULTOR => 'Consultor',
        };
    }
}