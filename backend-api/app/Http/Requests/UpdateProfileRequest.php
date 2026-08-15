<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $userId = $this->user()->id;
        $esAdministrador = $this->user()->role->value === 'administrador';

        return [
            'name' => [$esAdministrador ? 'required' : 'nullable', 'string', 'max:255'],
            'email' => [$esAdministrador ? 'required' : 'nullable', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'dni' => ['nullable', 'string', 'size:8', 'regex:/^[0-9]{8}$/', Rule::unique('users', 'dni')->ignore($userId)],
            'telefono' => ['nullable', 'string', 'regex:/^[0-9]{9}$/'],
            'cargo' => ['nullable', 'string', 'max:100'],

            'password_actual' => ['nullable', 'required_with:password_nuevo', 'string'],
            'password_nuevo' => ['nullable', Password::min(8)->mixedCase()->numbers()->symbols(), 'confirmed'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Ya existe otro usuario registrado con este correo.',
            'dni.unique' => 'Ya existe otro usuario registrado con este DNI.',
            'password_actual.required_with' => 'Debes ingresar tu contraseña actual para cambiarla.',
            'password_nuevo.min' => 'La nueva contraseña debe tener al menos 8 caracteres.',
            'password_nuevo.confirmed' => 'La confirmación de la nueva contraseña no coincide.',
            'telefono.regex' => 'El teléfono debe contener exactamente 9 dígitos numéricos.',
        ];
    }
}