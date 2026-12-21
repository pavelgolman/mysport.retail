<?php

namespace App\Models;

use App\Enums\ProductStockTransactionType;
use Database\Factories\ProductStockFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use InvalidArgumentException;

#[Fillable(['product_id', 'warehouse_id', 'color', 'size', 'price', 'quantity', 'sold', 'left'])]
class ProductStock extends Model
{
    /** @use HasFactory<ProductStockFactory> */
    use HasFactory;

    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'quantity' => 'integer',
            'sold' => 'integer',
            'left' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (ProductStock $stock): void {
            $stock->left = (int) $stock->quantity - (int) $stock->sold;
        });
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(ProductStockTransaction::class);
    }

    public function recordTransaction(int $quantity, ProductStockTransactionType $type): ProductStockTransaction
    {
        return ProductStockTransaction::record($this, $quantity, $type);
    }

    public function applyStockTransaction(int $quantity, ProductStockTransactionType $type): void
    {
        match ($type) {
            ProductStockTransactionType::Sold => $this->sold -= $quantity,
            ProductStockTransactionType::Manually,
            ProductStockTransactionType::Receiving => $this->quantity += $quantity,
        };

        if ($this->quantity < 0 || $this->sold < 0 || $this->sold > $this->quantity) {
            throw new InvalidArgumentException('Insufficient stock for this transaction.');
        }
    }
}
