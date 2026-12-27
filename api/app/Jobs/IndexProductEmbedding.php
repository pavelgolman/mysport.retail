<?php

namespace App\Jobs;

use App\Models\MerchantAiSettings;
use App\Models\Product;
use App\Services\Ai\ProductKnowledge;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Throwable;

class IndexProductEmbedding implements ShouldQueue
{
    use Queueable;

    public function __construct(public int $productId) {}

    public function handle(ProductKnowledge $knowledge): void
    {
        $product = Product::query()->with(['store', 'categories', 'stocks'])->find($this->productId);

        if (! $product instanceof Product) {
            return;
        }

        $settings = MerchantAiSettings::query()->find($product->store?->merchant_id);

        if (! $settings instanceof MerchantAiSettings || ! $settings->canEmbed()) {
            return;
        }

        try {
            $knowledge->indexProduct($product, $settings);
        } catch (Throwable $exception) {
            Log::warning('Product embedding index failed.', [
                'product_id' => $product->id,
                'message' => $exception->getMessage(),
            ]);
        }
    }
}
