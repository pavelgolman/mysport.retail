<?php

namespace App\Models;

use App\Support\StoreContacts;
use Database\Factories\StoreContactFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['store_id', 'phone_display', 'phone_tel', 'email', 'address', 'hours', 'maps_url', 'maps_embed'])]
class StoreContact extends Model
{
    /** @use HasFactory<StoreContactFactory> */
    use HasFactory;

    public $timestamps = false;

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    /**
     * @return array<string, string>
     */
    public function toResolvedArray(): array
    {
        return StoreContacts::merge($this->only([
            'phone_display',
            'phone_tel',
            'email',
            'address',
            'hours',
            'maps_url',
            'maps_embed',
        ]));
    }

    /**
     * @return array{id: int, address: string, hours: string, phone_display: string}
     */
    public function toPickupArray(): array
    {
        $resolved = $this->toResolvedArray();

        return [
            'id' => $this->id,
            'address' => $resolved['address'],
            'hours' => $resolved['hours'],
            'phone_display' => $resolved['phone_display'],
        ];
    }
}
