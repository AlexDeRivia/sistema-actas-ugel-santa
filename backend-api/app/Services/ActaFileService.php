<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class ActaFileService
{
    private const BASE_PATH = 'actas';

    /**
     * Guarda el archivo PDF físicamente (con nombre UUID inmutable)
     * y genera un nombre "amigable" basado en los metadatos del acta.
     */
    public function guardar(UploadedFile $archivo, array $metadatosActa): array
    {
        $nombreFisico = Str::uuid() . '.' . $archivo->getClientOriginalExtension();

        $rutaCarpeta = self::BASE_PATH . "/{$metadatosActa['periodo_lectivo']}/{$metadatosActa['nivel_educativo']}";

        $rutaGuardada = $archivo->storeAs($rutaCarpeta, $nombreFisico, 'local');

        return [
            'file_path' => $rutaGuardada,
            'nombre_original' => $this->generarNombreAmigable($metadatosActa),
            'file_size' => $archivo->getSize(),
        ];
    }

    /**
     * Construye un nombre legible y seguro a partir de los 4 campos
     * de la llave única del acta (garantiza unicidad y evita caracteres problemáticos).
     * Ejemplo de resultado: "0478040_2015_5A.pdf"
     */
    private function generarNombreAmigable(array $metadatos): string
    {
        $partes = [
            $metadatos['codigo_modular'],
            $metadatos['periodo_lectivo'],
            $metadatos['grado'] . $metadatos['seccion'],
        ];

        $nombreLimpio = collect($partes)
            ->map(fn($parte) => preg_replace('/[^A-Za-z0-9\-]/', '', (string) $parte))
            ->implode('_');

        return "{$nombreLimpio}.pdf";
    }

    public function eliminar(string $filePath): bool
    {
        return \Storage::disk('local')->delete($filePath);
    }


    public function reemplazar(UploadedFile $archivoNuevo, array $metadatosActa, string $rutaAnterior): array
    {
        $infoNuevoArchivo = $this->guardar($archivoNuevo, $metadatosActa);

        $this->eliminar($rutaAnterior);

        return $infoNuevoArchivo;
    }

}