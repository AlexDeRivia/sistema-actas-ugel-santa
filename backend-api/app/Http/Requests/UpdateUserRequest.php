<?php

namespace App\Http\Requests;

use App\Enums\RoleEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $userId = $this->route('user')->id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'password' => ['nullable', 'string', Password::min(8)->mixedCase()->numbers()->symbols()],
            'role' => ['required', Rule::in(RoleEnum::values())],
            'is_active' => ['required', 'boolean'],
            'dni' => ['nullable', 'string', 'size:8', 'regex:/^[0-9]{8}$/', Rule::unique('users', 'dni')->ignore($userId)],
            'telefono' => ['nullable', 'string', 'regex:/^[0-9]{9}$/'],
            'cargo' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Ya existe otro usuario registrado con este correo.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
            'telefono.regex' => 'El teléfono debe contener exactamente 9 dígitos numéricos.',
        ];
    }
}