<?php

namespace App\Models;

use Database\Factories\CashierFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant_id', 'name', 'email', 'phone', 'status', 'password'])]
class Cashier extends Account
{
    /** @use HasFactory<CashierFactory> */
    use HasFactory;

    public function authArea(): string
    {
        return 'cashier';
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
