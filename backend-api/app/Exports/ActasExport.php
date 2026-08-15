<?php

namespace App\Exports;

use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class ActasExport implements
    FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithStyles, WithTitle, WithEvents
{
    private const COLOR_NAVY = '1B3B6F';
    private const COLOR_SKY_LIGHT = 'E8F4FA';
    private const TOTAL_COLUMNAS = 9; // A hasta I

    public function __construct(private Builder $query) {}

    public function query()
    {
        return $this->query;
    }

    public function title(): string
    {
        return 'Actas Indexadas';
    }

    public function headings(): array
    {
        return [
            'Código Modular', 'Institución Educativa', 'Periodo Lectivo',
            'Nivel Educativo', 'Modalidad', 'Grado', 'Sección',
            'Indexado Por', 'Fecha de Indexación',
        ];
    }

    public function map($acta): array
    {
        return [
            $acta->codigo_modular,
            $acta->nombre_ie,
            $acta->periodo_lectivo,
            $acta->nivel_educativo->value,
            $acta->modalidad->value,
            $acta->grado,
            $acta->seccion,
            $acta->subidoPor?->name ?? 'Usuario eliminado',
            $acta->created_at->format('d/m/Y H:i'),
        ];
    }


    public function styles($sheet)
    {
        return [
            4 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => self::COLOR_NAVY],
                ],
                'alignment' => ['vertical' => Alignment::VERTICAL_CENTER],
            ],
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();

                $sheet->insertNewRowBefore(1, 3);

                $ultimaColumna = $this->columnaLetra(self::TOTAL_COLUMNAS);

                // Fila 1: título institucional
                $sheet->mergeCells("A1:{$ultimaColumna}1");
                $sheet->setCellValue('A1', 'UGEL SANTA — Sistema de Gestión de Actas de Estudio');
                $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(13)
                    ->getColor()->setRGB(self::COLOR_NAVY);
                $sheet->getRowDimension(1)->setRowHeight(26);

                // Fila 2: subtítulo con fecha de exportación
                $sheet->mergeCells("A2:{$ultimaColumna}2");
                $sheet->setCellValue('A2', 'Exportado el ' . now()->format('d/m/Y H:i'));
                $sheet->getStyle('A2')->getFont()->setItalic(true)->setSize(9)
                    ->getColor()->setRGB('6b7280');

                // Fila 3 queda en blanco como espaciador visual

                $rutaLogo = public_path('images/logo-ugel.jpg');
                if (file_exists($rutaLogo)) {
                    $drawing = new Drawing();
                    $drawing->setName('Logo UGEL');
                    $drawing->setPath($rutaLogo);
                    $drawing->setHeight(50);
                    $drawing->setCoordinates("{$ultimaColumna}1");
                    $drawing->setOffsetX(-55);
                    $drawing->setWorksheet($sheet);
                }

                $ultimaFila = $sheet->getHighestRow();
                $sheet->getStyle("A4:{$ultimaColumna}{$ultimaFila}")
                    ->getBorders()->getAllBorders()
                    ->setBorderStyle(Border::BORDER_THIN)
                    ->getColor()->setRGB('e5e7eb');

                for ($fila = 5; $fila <= $ultimaFila; $fila++) {
                    if ($fila % 2 === 0) {
                        $sheet->getStyle("A{$fila}:{$ultimaColumna}{$fila}")
                            ->getFill()->setFillType(Fill::FILL_SOLID)
                            ->getStartColor()->setRGB('f8fafc');
                    }
                }

                $sheet->setAutoFilter("A4:{$ultimaColumna}{$ultimaFila}");
                $sheet->freezePane('A5');
            },
        ];
    }

    private function columnaLetra(int $numero): string
    {
        return \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($numero);
    }
}