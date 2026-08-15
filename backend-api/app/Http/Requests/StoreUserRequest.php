<?php

namespace App\Http\Requests;

use App\Enums\RoleEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::min(8)->mixedCase()->numbers()->symbols()],
            'role' => ['required', Rule::in(RoleEnum::values())],
            'dni' => ['nullable', 'string', 'size:8', 'regex:/^[0-9]{8}$/', 'unique:users,dni'], 
            'telefono' => ['nullable', 'string', 'regex:/^[0-9]{9}$/'],
            'cargo' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Ya existe un usuario registrado con este correo.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'role.in' => 'El rol debe ser administrador, operador o consultor.',
            'telefono.regex' => 'El teléfono debe contener exactamente 9 dígitos numéricos.',
        ];
    }
}