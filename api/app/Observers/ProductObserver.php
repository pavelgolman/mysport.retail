<?php

namespace App\Observers;

use App\Jobs\IndexProductEmbedding;
use App\Models\Product;
use App\Models\ProductEmbedding;

class ProductObserver
{
    public function saved(Product $product): void
    {
        IndexProductEmbedding::dispatch($product->id);
    }

    public function deleted(Product $product): void
    {
        ProductEmbedding::query()->where('product_id', $product->id)->delete();
    }
}
