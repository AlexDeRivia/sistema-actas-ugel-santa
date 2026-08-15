<?php

namespace App\Support;

class TextoHelper
{

    public static function aTitulo(?string $texto): ?string
    {
        if ($texto === null) {
            return null;
        }

        $texto = trim(preg_replace('/\s+/', ' ', $texto)); 

        return mb_convert_case($texto, MB_CASE_TITLE, 'UTF-8');
    }

    public static function aTituloInstitucion(?string $texto): ?string
    {
        $normalizado = self::aTitulo($texto);

        if ($normalizado === null) {
            return null;
        }

        // Corrige el artefacto conocido: "I.e." -> "I.E." (y variantes de acentos: "I.e.p.", etc.)
        return preg_replace('/\bI\.e\./', 'I.E.', $normalizado);
    }
}