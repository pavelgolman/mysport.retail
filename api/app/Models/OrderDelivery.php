<?php

namespace App\Models;

use Database\Factories\OrderDeliveryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'order_id',
    'delivery_method',
    'store_contact_id',
    'delivery_city',
    'delivery_city_ref',
    'delivery_point',
    'delivery_point_ref',
    'delivery_address',
])]
class OrderDelivery extends Model
{
    /** @use HasFactory<OrderDeliveryFactory> */
    use HasFactory;

    protected $primaryKey = 'order_id';

    public $incrementing = false;

    public $timestamps = false;

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function storeContact(): BelongsTo
    {
        return $this->belongsTo(StoreContact::class);
    }

    /**
     * @return array{
     *     delivery_method: string|null,
     *     store_contact_id: int|null,
     *     delivery_city: string|null,
     *     delivery_point: string|null,
     *     delivery_address: string|null
     * }
     */
    public function toSnapshotArray(): array
    {
        return [
            'delivery_method' => $this->delivery_method,
            'store_contact_id' => $this->store_contact_id,
            'delivery_city' => $this->delivery_city,
            'delivery_point' => $this->delivery_point,
            'delivery_address' => $this->delivery_address,
        ];
    }
}
