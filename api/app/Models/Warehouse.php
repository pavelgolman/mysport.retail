<?php

namespace App\Models;

use App\Models\Concerns\HasLogo;
use Database\Factories\WarehouseFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

#[Fillable(['store_id', 'name', 'address'])]
class Warehouse extends Model implements HasMedia
{
    /** @use HasFactory<WarehouseFactory> */
    use HasFactory;

    use HasLogo;
    use InteractsWithMedia;

    public $timestamps = false;

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function stocks(): HasMany
    {
        return $this->hasMany(ProductStock::class);
    }

    public function registerMediaCollections(): void
    {
        $this->registerLogoCollection();
    }
}
