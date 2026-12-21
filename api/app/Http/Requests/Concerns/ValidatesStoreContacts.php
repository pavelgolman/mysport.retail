<?php

namespace App\Http\Requests\Concerns;

trait ValidatesStoreContacts
{
    /**
     * @return array<string, mixed>
     */
    protected function storeContactRules(): array
    {
        return [
            'contacts' => ['sometimes', 'array'],
            'contacts.phone_display' => ['nullable', 'string', 'max:255'],
            'contacts.phone_tel' => ['nullable', 'string', 'max:255'],
            'contacts.email' => ['nullable', 'string', 'max:255'],
            'contacts.address' => ['nullable', 'string', 'max:2000'],
            'contacts.hours' => ['nullable', 'string', 'max:2000'],
            'contacts.maps_url' => ['nullable', 'string', 'max:2000'],
            'contacts.maps_embed' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
