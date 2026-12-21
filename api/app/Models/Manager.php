<?php

namespace App\Models;

use Database\Factories\ManagerFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant_id', 'name', 'email', 'phone', 'status', 'password'])]
class Manager extends Account
{
    /** @use HasFactory<ManagerFactory> */
    use HasFactory;

    public function authArea(): string
    {
        return 'manager';
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
