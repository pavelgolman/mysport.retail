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

#[Fillable(['merchant_id', 'domain', 'landing_domain', 'name', 'theme', 'telegram_bot_name', 'telegram_bot_token', 'telegram_dev_auth', 'home_blocks'])]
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
            'home_blocks' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Store $store): void {
            $store->theme = ShopThemes::resolve($store->theme);
        });

        static::created(function (Store $store): void {
            $store->contacts()->firstOrCreate([]);
            $store->deliverySettings()->firstOrCreate([], StoreDeliverySettings::defaults());
        });
    }

    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    public function contacts(): HasMany
    {
        return $this->hasMany(StoreContact::class)->orderBy('id');
    }

    public function contact(): HasOne
    {
        return $this->hasOne(StoreContact::class)->orderBy('id');
    }

    public function deliverySettings(): HasOne
    {
        return $this->hasOne(StoreDeliverySettings::class);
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
     * @return list<array{id: int, address: string, hours: string, phone_display: string}>
     */
    public function pickupContacts(): array
    {
        $contacts = $this->relationLoaded('contacts')
            ? $this->contacts
            : $this->contacts()->get();

        return $contacts
            ->map(fn (StoreContact $contact) => $contact->toPickupArray())
            ->values()
            ->all();
    }

    public function resolvedDeliverySettings(): StoreDeliverySettings
    {
        $settings = $this->deliverySettings;

        if ($settings instanceof StoreDeliverySettings) {
            return $settings;
        }

        $settings = $this->deliverySettings()->firstOrCreate([], StoreDeliverySettings::defaults());
        $this->setRelation('deliverySettings', $settings);

        return $settings;
    }

    /**
     * @param  array<string, mixed>|null  $contacts
     */
    public function saveContacts(?array $contacts): StoreContact
    {
        $existing = $this->contact;

        if ($existing instanceof StoreContact) {
            $existing->update(StoreContacts::merge($contacts));
            $contact = $existing->refresh();
        } else {
            $contact = $this->contacts()->create(StoreContacts::merge($contacts));
        }

        $this->setRelation('contact', $contact);
        $this->unsetRelation('contacts');

        return $contact;
    }

    /**
     * @param  array<string, mixed>  $settings
     */
    public function saveDeliverySettings(array $settings): StoreDeliverySettings
    {
        $payload = [];

        foreach (StoreDeliverySettings::fields() as $field) {
            if (array_key_exists($field, $settings)) {
                $payload[$field] = $settings[$field];
            }
        }

        $record = $this->deliverySettings()->updateOrCreate(
            ['store_id' => $this->id],
            $payload === [] ? StoreDeliverySettings::defaults() : $payload,
        );

        $this->setRelation('deliverySettings', $record);

        return $record;
    }

    public function registerMediaCollections(): void
    {
        $this->registerLogoCollection();
    }
}
