<?php

namespace App\Models;

use App\Enums\NivelEducativoEnum;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Acta extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'actas';

    protected $fillable = [
        'codigo_modular',
        'nombre_ie',
        'periodo_lectivo',
        'nivel_educativo',
        'modalidad',
        'grado',
        'seccion',
        'file_path',
        'nombre_original_pdf',
        'file_size',
        'subido_por_user_id',
    ];

    protected function casts(): array
    {
        return [
            'nivel_educativo' => NivelEducativoEnum::class,
            'modalidad' => \App\Enums\ModalidadEnum::class,
            'file_size' => 'integer',
        ];
    }

    // --- Relaciones ---
    public function subidoPor()
    {
        return $this->belongsTo(User::class, 'subido_por_user_id');
    }

    // --- Scopes (para el Módulo 3: Búsqueda con filtros combinados) ---
    // Se usarán en la Fase 4, se dejan preparados desde ahora.

    public function scopeFiltrarPorCodigoModular($query, ?string $codigo)
    {
        return $query->when($codigo, fn($q) => $q->where('codigo_modular', 'like', "%{$codigo}%"));
    }

    public function scopeFiltrarPorPeriodo($query, ?string $periodo)
    {
        return $query->when($periodo, fn($q) => $q->where('periodo_lectivo', $periodo));
    }

    public function scopeFiltrarPorNivel($query, ?string $nivel)
    {
        return $query->when($nivel, fn($q) => $q->where('nivel_educativo', $nivel));
    }
    public function accessLogs()
    {
        return $this->hasMany(DocumentAccessLog::class);
    }

    public function editLogs()
    {
        return $this->hasMany(ActaEditLog::class);
    }
}