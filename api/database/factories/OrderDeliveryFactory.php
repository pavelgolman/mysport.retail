<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\OrderDelivery;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderDelivery>
 */
class OrderDeliveryFactory extends Factory
{
    protected $model = OrderDelivery::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'delivery_method' => 'pickup',
            'store_contact_id' => null,
            'delivery_city' => null,
            'delivery_city_ref' => null,
            'delivery_point' => null,
            'delivery_point_ref' => null,
            'delivery_address' => fake()->address(),
        ];
    }
}
