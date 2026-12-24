<?php

namespace App\Models;

use App\Models\Concerns\HasLogo;
use App\Support\ShopThemes;
use App\Support\StoreContacts;
use Database\Factories\StoreFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

#[Fillable(['merchant_id', 'domain', 'landing_domain', 'name', 'theme', 'telegram_bot_name', 'telegram_bot_token', 'telegram_dev_auth'])]
#[Hidden(['telegram_bot_token'])]
class Store extends Model implements HasMedia
{
    /** @use HasFactory<StoreFactory> */
    use HasFactory;

    use HasLogo;
    use InteractsWithMedia;

    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'telegram_dev_auth' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Store $store): void {
            $store->theme = ShopThemes::resolve($store->theme);
        });

        static::created(function (Store $store): void {
            $store->contact()->firstOrCreate([]);
        });
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function contact(): HasOne
    {
        return $this->hasOne(StoreContact::class);
    }

    public function categories(): HasMany
    {
        return $this->hasMany(Category::class);
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function warehouses(): HasMany
    {
        return $this->hasMany(Warehouse::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /**
     * @return array<string, string>
     */
    public function resolvedContacts(): array
    {
        return $this->contact?->toResolvedArray() ?? StoreContacts::defaults();
    }

    /**
     * @param  array<string, mixed>|null  $contacts
     */
    public function saveContacts(?array $contacts): StoreContact
    {
        $contact = $this->contact()->updateOrCreate(
            ['store_id' => $this->id],
            StoreContacts::merge($contacts),
        );

        $this->setRelation('contact', $contact);

        return $contact;
    }

    public function registerMediaCollections(): void
    {
        $this->registerLogoCollection();
    }
}
