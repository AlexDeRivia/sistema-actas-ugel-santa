<?php

namespace App\Services;

class GradoValidacionService
{
    /**
     * Devuelve los grados válidos según la combinación nivel + modalidad.
     * Basado en la estructura oficial del MINEDU:
     * - EBR: estructura tradicional por grados.
     * - EBA: se organiza en ciclos (Inicial, Intermedio, Avanzado), no en grados tradicionales.
     *   Ciclos Inicial+Intermedio equivalen a Primaria; Ciclo Avanzado equivale a Secundaria.
     *   EBA no tiene equivalente al nivel Inicial de EBR (dirigida a personas de 14 años a más).
     * - EBE: comparte los estándares curriculares de EBR con adaptaciones, se mantiene el mismo rango.
     * - EAD: sigue la misma estructura de grados que la modalidad regular.
     */
    public static function gradosValidosPara(?string $nivel, ?string $modalidad): array
    {
        if ($modalidad === 'EBA') {
            return match ($nivel) {
                'Primaria' => ['1', '2', '3'],  
                'Secundaria' => ['1', '2', '3', '4'], 
                default => [], 
            };
        }

        return match ($nivel) {
            'Inicial' => ['3', '4', '5'],
            'Primaria' => ['1', '2', '3', '4', '5', '6'],
            'Secundaria' => ['1', '2', '3', '4', '5'],
            default => [],
        };
    }
}