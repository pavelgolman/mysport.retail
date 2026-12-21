<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    protected $model = Category::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'store_id' => Store::factory(),
            'name' => fake()->unique()->words(2, true),
            'parent_id' => null,
        ];
    }

    public function childOf(Category $parent): static
    {
        return $this->state(fn (array $attributes): array => [
            'store_id' => $parent->store_id,
            'parent_id' => $parent->id,
        ]);
    }
}
