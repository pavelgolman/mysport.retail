<?php

namespace Database\Factories;

use App\Models\Cashier;
use App\Models\Merchant;

/**
 * @extends AccountFactory<Cashier>
 */
class CashierFactory extends AccountFactory
{
    protected $model = Cashier::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            ...parent::definition(),
            'merchant_id' => Merchant::factory(),
        ];
    }
}
