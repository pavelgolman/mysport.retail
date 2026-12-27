<?php

namespace Tests\Unit;

use App\Models\MerchantAiSettings;
use App\Models\Product;
use App\Models\ProductStock;
use App\Models\Store;
use App\Models\Warehouse;
use App\Services\Ai\ProductKnowledge;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductKnowledgeTest extends TestCase
{
    use RefreshDatabase;

    public function test_cosine_similarity_of_identical_vectors_is_one(): void
    {
        $knowledge = new ProductKnowledge;

        $this->assertEqualsWithDelta(1.0, $knowledge->cosine([1.0, 0.0], [1.0, 0.0]), 0.0001);
        $this->assertEqualsWithDelta(0.0, $knowledge->cosine([1.0, 0.0], [0.0, 1.0]), 0.0001);
    }

    public function test_keyword_search_finds_store_product(): void
    {
        $store = Store::factory()->create();
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Льон натуральний',
            'description' => 'Тканина для штор',
        ]);
        $warehouse = Warehouse::factory()->create(['store_id' => $store->id]);
        ProductStock::factory()->create([
            'product_id' => $product->id,
            'warehouse_id' => $warehouse->id,
            'price' => 199,
            'quantity' => 3,
            'sold' => 1,
        ]);

        $settings = MerchantAiSettings::query()->find($store->merchant_id);
        $results = (new ProductKnowledge)->search($store, $settings, ['query' => 'льон']);

        $this->assertCount(1, $results);
        $this->assertSame($product->id, $results[0]['id']);
        $this->assertSame('199.00', $results[0]['price']);
        $this->assertTrue($results[0]['in_stock']);

        $punctuated = (new ProductKnowledge)->search($store, $settings, ['query' => 'льон?']);
        $this->assertCount(1, $punctuated);
        $this->assertSame($product->id, $punctuated[0]['id']);
    }

    public function test_local_embeddings_find_similar_ukrainian_product(): void
    {
        $store = Store::factory()->create();
        $product = Product::factory()->create([
            'store_id' => $store->id,
            'name' => 'Льон натуральний',
            'description' => 'Тканина для штор',
        ]);
        $settings = MerchantAiSettings::query()->find($store->merchant_id);
        $knowledge = new ProductKnowledge;
        $knowledge->indexProduct($product->load(['categories', 'stocks', 'store']), $settings);

        $results = $knowledge->search($store, $settings, ['query' => 'лляна тканина для штор']);

        $this->assertNotEmpty($results);
        $this->assertSame($product->id, $results[0]['id']);
    }
}
