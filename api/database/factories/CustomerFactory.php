<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Customer>
 */
class CustomerFactory extends Factory
{
    protected $model = Customer::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'merchant_id' => Merchant::factory(),
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'phone' => fake()->optional()->numerify('+380#########'),
            'password' => 'password',
        ];
    }

    public function guest(): static
    {
        return $this->state(fn (array $attributes): array => [
            'name' => null,
            'email' => null,
            'phone' => null,
            'password' => null,
        ]);
    }
}
