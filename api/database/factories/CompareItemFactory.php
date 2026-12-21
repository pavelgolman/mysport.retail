<?php

namespace Database\Factories;

use App\Models\CompareItem;
use App\Models\Customer;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CompareItem>
 */
class CompareItemFactory extends Factory
{
    protected $model = CompareItem::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'customer_id' => Customer::factory(),
            'product_id' => Product::factory(),
        ];
    }
}
