<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Merchant;

/**
 * @extends AccountFactory<Client>
 */
class ClientFactory extends AccountFactory
{
    protected $model = Client::class;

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
