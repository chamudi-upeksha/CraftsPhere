<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $role = $this->input('role');

        if (! $this->has('role') || empty($role)) {
            $role = 'buyer';
            $this->merge(['role' => 'buyer']);
        }

        if ($role !== 'seller') {
            $this->request->remove('shop_name');
            $this->request->remove('experience_years');
            $this->request->remove('description');
            $this->request->remove('location');
        }
    }

    public function rules(): array
    {
        return [
            'full_name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'nullable|in:buyer,seller',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',

            // Conditional seller profile rules
            'shop_name' => 'required_if:role,seller|string|max:255',
            'experience_years' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
            'location' => 'nullable|string|max:255',
            'profile_picture' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:10240',
        ];
    }

    protected function failedValidation(Validator $validator)
    {
        $firstError = $validator->errors()->first() ?: 'Validation errors';

        throw new HttpResponseException(response()->json([
            'success' => false,
            'message' => $firstError,
            'data' => $validator->errors(),
        ], 422));
    }
}
