<?php

namespace App\Http\Requests\Merchant;

use App\Enums\AiProvider;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAiSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'enabled' => ['sometimes', 'boolean'],
            'provider' => ['sometimes', 'string', Rule::in(AiProvider::values())],
            'model' => ['sometimes', 'string', 'max:120'],
            'api_key' => ['sometimes', 'nullable', 'string', 'max:255'],
            'embedding_api_key' => ['sometimes', 'nullable', 'string', 'max:255'],
            'instructions' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ];
    }
}
