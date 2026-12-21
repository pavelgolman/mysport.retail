<?php

namespace App\Models;

use Database\Factories\MerchantSettingsFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['merchant_id', 'host_promo', 'host_shop', 'currency'])]
class MerchantSettings extends Model
{
    /** @use HasFactory<MerchantSettingsFactory> */
    use HasFactory;

    protected $primaryKey = 'merchant_id';

    public $incrementing = false;

    public $timestamps = false;

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }
}
