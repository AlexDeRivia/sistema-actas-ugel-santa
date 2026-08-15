<?php

namespace App\Http\Requests;

use App\Enums\NivelEducativoEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Enums\ModalidadEnum;
use App\Services\GradoValidacionService;
use App\Support\TextoHelper;

class StoreActaRequest extends FormRequest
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
                $gradosValidos = GradoValidacionService::gradosValidosPara(
                    $this->input('nivel_educativo'),
                    $this->input('modalidad')
                );

                if (empty($gradosValidos)) {
                    $fail("La combinación de nivel educativo y modalidad seleccionada no es válida (revisa que EBA no aplique para nivel Inicial).");
                    return;
                }

                if (!in_array($value, $gradosValidos, true)) {
                    $fail("El grado '{$value}' no es válido para el nivel y modalidad seleccionados.");
                }
            }],
            'seccion' => ['required', 'string', Rule::in(['A', 'B', 'C', 'D', 'E', 'F'])],
            'archivo_pdf' => ['required', 'file', 'mimes:pdf', 'max:10240'],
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
            'codigo_modular.required' => 'El código modular es obligatorio.',
            'periodo_lectivo.digits' => 'El periodo lectivo debe tener exactamente 4 dígitos (ej. 2015).',
            'nivel_educativo.in' => 'El nivel educativo debe ser Inicial, Primaria o Secundaria.',
            'archivo_pdf.required' => 'Debe adjuntar el archivo PDF del acta.',
            'archivo_pdf.mimes' => 'El archivo debe ser un PDF válido.',
            'archivo_pdf.max' => 'El archivo no debe superar los 10MB.',
        ];
    }
}