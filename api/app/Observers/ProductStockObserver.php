<?php

namespace App\Observers;

use App\Jobs\IndexProductEmbedding;
use App\Models\ProductStock;

class ProductStockObserver
{
    public function saved(ProductStock $stock): void
    {
        IndexProductEmbedding::dispatch($stock->product_id);
    }

    public function deleted(ProductStock $stock): void
    {
        IndexProductEmbedding::dispatch($stock->product_id);
    }
}
