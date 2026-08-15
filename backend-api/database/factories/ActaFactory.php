<?php

namespace Database\Factories;

use App\Enums\NivelEducativoEnum;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ActaFactory extends Factory
{
    /**
     * Contador estático para garantizar codigo_modular únicos y variados
     * sin depender solo del azar de Faker (evita colisiones con la unique key).
     */
    private static int $contador = 0;

    public function definition(): array
    {
        self::$contador++;

        $nivel = $this->faker->randomElement(NivelEducativoEnum::values());
        $periodo = (string) $this->faker->numberBetween(2015, 2025);
        $grado = $this->grado_segun_nivel($nivel);
        $seccion = $this->faker->randomElement(['A', 'B', 'C', 'D']);

        $codigoModular = str_pad((string) (400000 + self::$contador), 7, '0', STR_PAD_LEFT);

        return [
            'codigo_modular' => $codigoModular,
            'nombre_ie' => $this->faker->randomElement([
                'I.E. San Martín de Porres',
                'I.E. Nuestra Señora de Alta Gracia',
                'I.E. Túpac Amaru',
                'I.E. José Carlos Mariátegui',
                'I.E. Simón Bolívar',
                'I.E. Andrés Avelino Cáceres',
                'I.E. Miguel Grau',
            ]),
            'periodo_lectivo' => $periodo,
            'nivel_educativo' => $nivel,
            'modalidad' => 'EBR',
            'grado' => $grado,
            'seccion' => $seccion,
            'file_path' => 'actas/' . $periodo . '/' . $nivel . '/' . Str::uuid() . '.pdf',
            'nombre_original_pdf' => "acta_{$codigoModular}_{$periodo}.pdf",
            'file_size' => $this->faker->numberBetween(150000, 900000),
            'subido_por_user_id' => User::inRandomOrder()->first()?->id ?? 1,
        ];
    }


    private function grado_segun_nivel(string $nivel): string
    {
        return match ($nivel) {
            'Inicial' => (string) $this->faker->numberBetween(3, 5),    
            'Primaria' => (string) $this->faker->numberBetween(1, 6),   
            'Secundaria' => (string) $this->faker->numberBetween(1, 5), 
            default => '1',
        };
    }
}