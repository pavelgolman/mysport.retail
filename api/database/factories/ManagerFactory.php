<?php

namespace Database\Factories;

use App\Models\Manager;
use App\Models\Merchant;

/**
 * @extends AccountFactory<Manager>
 */
class ManagerFactory extends AccountFactory
{
    protected $model = Manager::class;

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
