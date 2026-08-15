<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActaEditLog extends Model
{
    protected $fillable = ['acta_id', 'user_id', 'accion', 'cambios'];

    protected function casts(): array
    {
        return ['cambios' => 'array'];
    }

    public function acta()
    {
        return $this->belongsTo(Acta::class);
    }

    public function usuario()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}