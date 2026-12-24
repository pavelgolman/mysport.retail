<?php

namespace App\Models;

use Database\Factories\MerchantUserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['merchant_id', 'name', 'email', 'phone', 'status', 'password', 'telegram_id', 'telegram_username'])]
class MerchantUser extends Account
{
    /** @use HasFactory<MerchantUserFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            ...parent::casts(),
            'telegram_id' => 'integer',
        ];
    }

    public function authArea(): string
    {
        return 'merchant';
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function invites(): HasMany
    {
        return $this->hasMany(MerchantUserInvite::class);
    }
}
