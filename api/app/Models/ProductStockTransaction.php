<?php

namespace App\Models;

use App\Enums\ProductStockTransactionType;
use Database\Factories\ProductStockTransactionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

#[Fillable(['product_stock_id', 'quantity', 'type'])]
class ProductStockTransaction extends Model
{
    /** @use HasFactory<ProductStockTransactionFactory> */
    use HasFactory;

    public const UPDATED_AT = null;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'type' => ProductStockTransactionType::class,
            'created_at' => 'datetime',
        ];
    }

    public function productStock(): BelongsTo
    {
        return $this->belongsTo(ProductStock::class);
    }

    /**
     * Persist a ledger row and apply it to the stock under a row lock.
     */
    public static function record(ProductStock $stock, int $quantity, ProductStockTransactionType $type): self
    {
        if ($quantity === 0) {
            throw new InvalidArgumentException('Transaction quantity cannot be zero.');
        }

        return DB::transaction(function () use ($stock, $quantity, $type): self {
            $locked = ProductStock::query()
                ->whereKey($stock->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $locked->applyStockTransaction($quantity, $type);
            $locked->save();

            $transaction = $locked->transactions()->create([
                'quantity' => $quantity,
                'type' => $type,
            ]);

            $stock->setRawAttributes($locked->getAttributes(), true);

            return $transaction;
        }, 3);
    }
}
