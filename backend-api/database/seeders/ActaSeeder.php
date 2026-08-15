<?php

namespace Database\Seeders;

use App\Models\Acta;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ActaSeeder extends Seeder
{
    public function run(): void
    {
        //Genera un PDF mínimo válido en memoria
        $contenidoPdfPrueba = $this->generarPdfDePrueba();

        //50 actas de prueba
        Acta::factory()
            ->count(50)
            ->make() 
            ->each(function (Acta $acta) use ($contenidoPdfPrueba) {
                $nombreUnico = Str::uuid() . '.pdf';
                $rutaCarpeta = "actas/{$acta->periodo_lectivo}/{$acta->nivel_educativo->value}";
                $rutaCompleta = "{$rutaCarpeta}/{$nombreUnico}";

                Storage::disk('local')->put($rutaCompleta, $contenidoPdfPrueba);

                $acta->file_path = $rutaCompleta;
                $acta->save();
            });

        $this->command->info('50 actas de prueba creadas con éxito (incluyendo PDFs de prueba).');
    }

 
    private function generarPdfDePrueba(): string
    {
        return <<<PDF
%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length 100 >>
stream
BT
/F1 18 Tf
50 700 Td
(ACTA DE PRUEBA - Datos generados por Seeder) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
0
%%EOF
PDF;
    }
}