<?php

namespace App\Models;

use Database\Factories\MerchantFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable(['key', 'name'])]
class Merchant extends Model
{
    /** @use HasFactory<MerchantFactory> */
    use HasFactory;

    public $timestamps = false;

    protected static function booted(): void
    {
        static::created(function (Merchant $merchant): void {
            $merchant->settings()->firstOrCreate([]);
        });
    }

    public function settings(): HasOne
    {
        return $this->hasOne(MerchantSettings::class);
    }

    public function merchantUsers(): HasMany
    {
        return $this->hasMany(MerchantUser::class);
    }

    public function clients(): HasMany
    {
        return $this->hasMany(Client::class);
    }

    public function managers(): HasMany
    {
        return $this->hasMany(Manager::class);
    }

    public function cashiers(): HasMany
    {
        return $this->hasMany(Cashier::class);
    }

    public function stores(): HasMany
    {
        return $this->hasMany(Store::class);
    }

    public function hasRelatedRecords(): bool
    {
        return $this->merchantUsers()->exists()
            || $this->clients()->exists()
            || $this->managers()->exists()
            || $this->cashiers()->exists()
            || $this->stores()->exists();
    }
}
