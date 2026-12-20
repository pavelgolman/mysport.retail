<?php

namespace Database\Factories;

use App\Models\Merchant;
use Illuminate\Support\Str;

/**
 * @extends AccountFactory<Merchant>
 */
class MerchantFactory extends AccountFactory
{
    protected $model = Merchant::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->company();

        return [
            ...parent::definition(),
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numerify('###'),
        ];
    }
}
