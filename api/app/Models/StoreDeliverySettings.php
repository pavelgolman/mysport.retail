<?php

namespace App\Models;

use Database\Factories\StoreDeliverySettingsFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'store_id',
    'delivery_novaposhta',
    'delivery_meest',
    'delivery_ukrposhta',
    'delivery_pickup',
    'novaposhta_api_key',
    'ukrposhta_bearer',
    'meest_login',
    'meest_password',
])]
#[Hidden(['novaposhta_api_key', 'ukrposhta_bearer', 'meest_password'])]
class StoreDeliverySettings extends Model
{
    /** @use HasFactory<StoreDeliverySettingsFactory> */
    use HasFactory;

    protected $primaryKey = 'store_id';

    public $incrementing = false;

    public $timestamps = false;

    /**
     * @return array<string, bool>
     */
    public static function defaults(): array
    {
        return [
            'delivery_novaposhta' => false,
            'delivery_meest' => false,
            'delivery_ukrposhta' => false,
            'delivery_pickup' => false,
        ];
    }

    /**
     * @return list<string>
     */
    public static function fields(): array
    {
        return [
            'delivery_novaposhta',
            'delivery_meest',
            'delivery_ukrposhta',
            'delivery_pickup',
            'novaposhta_api_key',
            'ukrposhta_bearer',
            'meest_login',
            'meest_password',
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'delivery_novaposhta' => 'boolean',
            'delivery_meest' => 'boolean',
            'delivery_ukrposhta' => 'boolean',
            'delivery_pickup' => 'boolean',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    /**
     * @return array{
     *     delivery_novaposhta: bool,
     *     delivery_meest: bool,
     *     delivery_ukrposhta: bool,
     *     delivery_pickup: bool,
     *     novaposhta_api_key_set: bool,
     *     ukrposhta_bearer_set: bool,
     *     meest_login: string|null,
     *     meest_password_set: bool
     * }
     */
    public function toAdminArray(): array
    {
        return [
            'delivery_novaposhta' => (bool) $this->delivery_novaposhta,
            'delivery_meest' => (bool) $this->delivery_meest,
            'delivery_ukrposhta' => (bool) $this->delivery_ukrposhta,
            'delivery_pickup' => (bool) $this->delivery_pickup,
            'novaposhta_api_key_set' => filled($this->novaposhta_api_key),
            'ukrposhta_bearer_set' => filled($this->ukrposhta_bearer),
            'meest_login' => $this->meest_login,
            'meest_password_set' => filled($this->meest_password),
        ];
    }
}
