<?php

namespace App\Models;

use App\Models\Concerns\HasLogo;
use App\Support\PromoSiteContent;
use Database\Factories\MerchantFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

#[Fillable(['key', 'name'])]
class Merchant extends Model implements HasMedia
{
    /** @use HasFactory<MerchantFactory> */
    use HasFactory;

    use HasLogo;
    use InteractsWithMedia;

    public $timestamps = false;

    protected static function booted(): void
    {
        static::created(function (Merchant $merchant): void {
            $merchant->settings()->firstOrCreate([]);
            $merchant->aiSettings()->firstOrCreate([], MerchantAiSettings::defaults());
            $merchant->site()->firstOrCreate([], [
                'content' => PromoSiteContent::defaults(),
            ]);
        });
    }

    public function settings(): HasOne
    {
        return $this->hasOne(MerchantSettings::class);
    }

    public function aiSettings(): HasOne
    {
        return $this->hasOne(MerchantAiSettings::class);
    }

    public function site(): HasOne
    {
        return $this->hasOne(MerchantSite::class);
    }

    public function merchantUsers(): HasMany
    {
        return $this->hasMany(MerchantUser::class);
    }

    public function clients(): HasMany
    {
        return $this->hasMany(Client::class);
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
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
            || $this->customers()->exists()
            || $this->orders()->exists()
            || $this->managers()->exists()
            || $this->cashiers()->exists()
            || $this->stores()->exists();
    }

    public function registerMediaCollections(): void
    {
        $this->registerLogoCollection();
    }
}
