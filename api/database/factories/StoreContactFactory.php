<?php

namespace Database\Factories;

use App\Models\Store;
use App\Models\StoreContact;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreContact>
 */
class StoreContactFactory extends Factory
{
    protected $model = StoreContact::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'store_id' => fn () => Store::withoutEvents(
                fn () => Store::factory()->create()->id,
            ),
            'phone_display' => fake()->numerify('050 ### ## ##'),
            'phone_tel' => fake()->numerify('+380#########'),
            'email' => fake()->unique()->safeEmail(),
            'address' => fake()->address(),
            'hours' => '10:00 - 18:00',
            'maps_url' => null,
            'maps_embed' => null,
        ];
    }
}
