<?php

namespace App\Http\Requests\Merchant;

use App\Support\PromoSiteContent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateSiteRequest extends FormRequest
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
            'content' => ['required', 'array'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $content = $this->input('content');

            if (! is_array($content)) {
                return;
            }

            $this->assertMatchesSchema($validator, PromoSiteContent::defaults(), $content, 'content');
        });
    }

    /**
     * @param  array<string, mixed>  $schema
     * @param  array<mixed>  $value
     */
    private function assertMatchesSchema(Validator $validator, array $schema, array $value, string $path): void
    {
        foreach (array_keys($value) as $key) {
            if (! array_key_exists($key, $schema)) {
                $validator->errors()->add($path.'.'.$key, 'The '.$path.'.'.$key.' field is not allowed.');
            }
        }

        foreach ($schema as $key => $sample) {
            if (! array_key_exists($key, $value)) {
                continue;
            }

            $this->assertMatchesValue($validator, $sample, $value[$key], $path.'.'.$key);
        }
    }

    private function assertMatchesValue(Validator $validator, mixed $sample, mixed $value, string $path): void
    {
        if (is_string($sample)) {
            if (! is_string($value)) {
                $validator->errors()->add($path, 'The '.$path.' field must be a string.');

                return;
            }

            if (mb_strlen($value) > 5000) {
                $validator->errors()->add($path, 'The '.$path.' field must not be greater than 5000 characters.');
            }

            return;
        }

        if (! is_array($sample)) {
            return;
        }

        if (! is_array($value)) {
            $validator->errors()->add($path, 'The '.$path.' field must be an array.');

            return;
        }

        if (array_is_list($sample)) {
            if (count($value) > 30) {
                $validator->errors()->add($path, 'The '.$path.' field must not have more than 30 items.');
            }

            $itemSample = $sample[0] ?? '';

            foreach (array_values($value) as $index => $item) {
                $this->assertMatchesValue($validator, $itemSample, $item, $path.'.'.$index);
            }

            return;
        }

        $this->assertMatchesSchema($validator, $sample, $value, $path);
    }
}
