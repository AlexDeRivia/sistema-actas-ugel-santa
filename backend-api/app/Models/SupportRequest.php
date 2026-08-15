<?php

namespace App\Models;

use App\Enums\EstadoSolicitudEnum;
use App\Enums\TipoSolicitudEnum;
use Illuminate\Database\Eloquent\Model;

class SupportRequest extends Model
{
    protected $fillable = [
        'user_id', 'nombre_contacto', 'email_contacto',
        'tipo', 'mensaje', 'estado', 'nota_admin', 'atendido_por_user_id',
    ];

    protected function casts(): array
    {
        return [
            'tipo' => TipoSolicitudEnum::class,
            'estado' => EstadoSolicitudEnum::class,
        ];
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function atendidoPor()
    {
        return $this->belongsTo(User::class, 'atendido_por_user_id');
    }
}