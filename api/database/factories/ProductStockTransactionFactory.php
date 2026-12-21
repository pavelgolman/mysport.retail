<?php

namespace Database\Factories;

use App\Enums\ProductStockTransactionType;
use App\Models\ProductStock;
use App\Models\ProductStockTransaction;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductStockTransaction>
 */
class ProductStockTransactionFactory extends Factory
{
    protected $model = ProductStockTransaction::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'product_stock_id' => ProductStock::factory(),
            'quantity' => fake()->numberBetween(1, 10),
            'type' => ProductStockTransactionType::Receiving,
        ];
    }

    public function sold(?int $quantity = null): static
    {
        return $this->state(fn (): array => [
            'type' => ProductStockTransactionType::Sold,
            'quantity' => $quantity ?? -1 * fake()->numberBetween(1, 5),
        ]);
    }

    public function manually(?int $quantity = null): static
    {
        return $this->state(fn (): array => [
            'type' => ProductStockTransactionType::Manually,
            'quantity' => $quantity ?? fake()->randomElement([-3, -1, 1, 2, 4]),
        ]);
    }

    public function receiving(?int $quantity = null): static
    {
        return $this->state(fn (): array => [
            'type' => ProductStockTransactionType::Receiving,
            'quantity' => $quantity ?? fake()->numberBetween(1, 10),
        ]);
    }
}
