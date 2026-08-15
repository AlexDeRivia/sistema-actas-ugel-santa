<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class ResetUserPassword extends Command
{
    protected $signature = 'user:reset-password {email} {password}';
    protected $description = 'Restablece la contraseña de un usuario (uso de emergencia, solo consola del servidor)';

    public function handle(): int
    {
        $email = $this->argument('email');
        $password = $this->argument('password');

        if (strlen($password) < 8) {
            $this->error('La contraseña debe tener al menos 8 caracteres.');
            return self::FAILURE;
        }

        $user = User::where('email', $email)->first();

        if (!$user) {
            $this->error("No se encontró ningún usuario con el correo: {$email}");
            return self::FAILURE;
        }

        $user->update(['password' => Hash::make($password)]);

        $this->info("Contraseña restablecida correctamente para: {$user->name} ({$user->email}).");
        return self::SUCCESS;
    }
}