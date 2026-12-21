<?php

namespace App\Models;

use Database\Factories\MerchantUserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant_id', 'name', 'email', 'phone', 'status', 'password'])]
class MerchantUser extends Account
{
    /** @use HasFactory<MerchantUserFactory> */
    use HasFactory;

    public function authArea(): string
    {
        return 'merchant';
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
