<?php

namespace App\Http\Requests;

use App\Enums\ModalidadEnum;
use App\Enums\NivelEducativoEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Support\TextoHelper;

class UpdateActaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'codigo_modular' => ['required', 'string', 'regex:/^[0-9]{6,7}$/'],
            'nombre_ie' => ['required', 'string', 'max:255'],
            'periodo_lectivo' => ['required', 'digits:4', 'integer', 'min:1990', 'max:' . (date('Y') + 1)],
            'nivel_educativo' => ['required', Rule::in(NivelEducativoEnum::values())],
            'modalidad' => ['required', Rule::in(ModalidadEnum::values())],
            'grado' => ['required', 'string', function ($attribute, $value, $fail) {
                $gradosValidos = match ($this->input('nivel_educativo')) {
                    'Inicial' => ['3', '4', '5'],
                    'Primaria' => ['1', '2', '3', '4', '5', '6'],
                    'Secundaria' => ['1', '2', '3', '4', '5'],
                    default => [],
                };
                if (!in_array($value, $gradosValidos, true)) {
                    $fail("El grado '{$value}' no es válido para el nivel educativo seleccionado.");
                }
            }],
            'seccion' => ['required', 'string', Rule::in(['A', 'B', 'C', 'D', 'E', 'F'])],

            'archivo_pdf' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
        ];
    }
    
    protected function prepareForValidation(): void
    {
        if ($this->has('nombre_ie')) {
            $this->merge([
                'nombre_ie' => TextoHelper::aTituloInstitucion($this->input('nombre_ie')),
            ]);
        }
    }

    public function messages(): array
    {
        return [
            'archivo_pdf.mimes' => 'El archivo debe ser un PDF válido.',
            'archivo_pdf.max' => 'El archivo no debe superar los 10MB.',
        ];
    }
}