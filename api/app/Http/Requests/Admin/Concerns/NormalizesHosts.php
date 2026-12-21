<?php

namespace App\Http\Requests\Admin\Concerns;

use Illuminate\Validation\Rule;

trait NormalizesHosts
{
    protected function normalizeHosts(): void
    {
        $settings = $this->input('settings');

        if (! is_array($settings)) {
            return;
        }

        foreach (['host_promo', 'host_shop'] as $field) {
            if (! array_key_exists($field, $settings)) {
                continue;
            }

            $value = $settings[$field];

            if (! is_string($value)) {
                continue;
            }

            $value = strtolower(trim($value));
            $settings[$field] = $value === '' ? null : $value;
        }

        $this->merge(['settings' => $settings]);
    }

    /**
     * @return list<mixed>
     */
    protected function hostRules(string $column, ?int $merchantId = null): array
    {
        $unique = Rule::unique('merchant_settings', $column);

        if ($merchantId !== null) {
            $unique->ignore($merchantId, 'merchant_id');
        }

        return [
            'nullable',
            'string',
            'max:255',
            'regex:/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/',
            $unique,
        ];
    }
}
