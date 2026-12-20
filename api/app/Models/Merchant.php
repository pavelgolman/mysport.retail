<?php

namespace App\Models;

use Database\Factories\MerchantFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'email', 'phone', 'status', 'password'])]
class Merchant extends Account
{
    /** @use HasFactory<MerchantFactory> */
    use HasFactory;

    public function authArea(): string
    {
        return 'merchant';
    }

    public function managers(): HasMany
    {
        return $this->hasMany(Manager::class);
    }

    public function cashiers(): HasMany
    {
        return $this->hasMany(Cashier::class);
    }
}
