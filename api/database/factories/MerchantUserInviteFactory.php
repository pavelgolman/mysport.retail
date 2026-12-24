<?php

namespace Database\Factories;

use App\Models\MerchantUser;
use App\Models\MerchantUserInvite;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MerchantUserInvite>
 */
class MerchantUserInviteFactory extends Factory
{
    protected $model = MerchantUserInvite::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'merchant_user_id' => MerchantUser::factory(),
            'code' => bin2hex(random_bytes(12)),
            'used_at' => null,
            'used_telegram_id' => null,
            'revoked_at' => null,
        ];
    }

    public function used(): static
    {
        return $this->state(fn (array $attributes): array => [
            'used_at' => now(),
            'used_telegram_id' => fake()->numerify('########'),
        ]);
    }
}
