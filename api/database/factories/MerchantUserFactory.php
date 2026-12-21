<?php

namespace Database\Factories;

use App\Models\Merchant;
use App\Models\MerchantUser;

/**
 * @extends AccountFactory<MerchantUser>
 */
class MerchantUserFactory extends AccountFactory
{
    protected $model = MerchantUser::class;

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
