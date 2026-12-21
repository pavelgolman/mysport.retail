<?php

namespace App\Http\Requests\Merchant;

use App\Http\Requests\Concerns\ValidatesStoreContacts;
use Illuminate\Foundation\Http\FormRequest;

class UpdateStoreRequest extends FormRequest
{
    use ValidatesStoreContacts;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->storeContactRules();
    }
}
