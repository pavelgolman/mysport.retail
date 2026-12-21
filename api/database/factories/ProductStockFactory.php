<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Warehouse;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductStock>
 */
class ProductStockFactory extends Factory
{
    protected $model = ProductStock::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $quantity = fake()->numberBetween(0, 50);
        $sold = fake()->numberBetween(0, $quantity);

        return [
            'product_id' => Product::factory(),
            'warehouse_id' => Warehouse::factory(),
            'color' => fake()->optional()->safeColorName(),
            'size' => fake()->optional()->randomElement(['XS', 'S', 'M', 'L', 'XL']),
            'price' => fake()->randomFloat(2, 10, 500),
            'quantity' => $quantity,
            'sold' => $sold,
            'left' => $quantity - $sold,
        ];
    }
}
