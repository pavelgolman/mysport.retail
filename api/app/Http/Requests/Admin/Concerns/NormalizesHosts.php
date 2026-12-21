<?php

namespace App\Http\Requests\Admin\Concerns;

use Illuminate\Validation\Rule;

trait NormalizesHosts
{
    /**
     * @param  list<string>  $fields
     */
    protected function normalizeHostFields(array $fields): void
    {
        $payload = [];

        foreach ($fields as $field) {
            if (! $this->exists($field)) {
                continue;
            }

            $value = $this->input($field);

            if (! is_string($value)) {
                continue;
            }

            $value = strtolower(trim($value));
            $payload[$field] = $value === '' ? null : $value;
        }

        if ($payload !== []) {
            $this->merge($payload);
        }
    }

    /**
     * @return list<mixed>
     */
    protected function uniqueHostRules(string $table, string $column, ?int $ignoreId = null): array
    {
        $unique = Rule::unique($table, $column);

        if ($ignoreId !== null) {
            $unique->ignore($ignoreId);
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
