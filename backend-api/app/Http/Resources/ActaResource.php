<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'codigo_modular' => $this->codigo_modular,
            'nombre_ie' => $this->nombre_ie,
            'periodo_lectivo' => $this->periodo_lectivo,
            'nivel_educativo' => $this->nivel_educativo->value,
            'modalidad' => $this->modalidad,
            'grado' => $this->grado,
            'seccion' => $this->seccion,
            'nombre_original_pdf' => $this->nombre_original_pdf,
            'file_size' => $this->file_size,
            'subido_por' => $this->whenLoaded('subidoPor', fn() => $this->subidoPor->name),
            'modalidad' => $this->modalidad->value,
            'created_at' => $this->created_at->format('d/m/Y H:i'),
        ];
    }
}