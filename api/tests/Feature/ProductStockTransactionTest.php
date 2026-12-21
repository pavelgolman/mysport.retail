<?php

namespace Tests\Feature;

use App\Enums\ProductStockTransactionType;
use App\Models\ProductStock;
use App\Models\ProductStockTransaction;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class ProductStockTransactionTest extends TestCase
{
    use RefreshDatabase;

    public function test_transaction_belongs_to_product_stock(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 10,
            'sold' => 0,
        ]);

        $transaction = ProductStockTransaction::factory()->create([
            'product_stock_id' => $stock->id,
            'quantity' => 4,
            'type' => ProductStockTransactionType::Receiving,
        ]);

        $this->assertTrue($transaction->productStock->is($stock));
        $this->assertTrue($stock->transactions->contains($transaction));
        $this->assertSame(4, $transaction->quantity);
        $this->assertSame(ProductStockTransactionType::Receiving, $transaction->type);
        $this->assertNotNull($transaction->created_at);
    }

    public function test_receiving_increases_quantity_and_left(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 10,
            'sold' => 2,
        ]);

        $transaction = $stock->recordTransaction(5, ProductStockTransactionType::Receiving);

        $stock->refresh();

        $this->assertSame(15, $stock->quantity);
        $this->assertSame(2, $stock->sold);
        $this->assertSame(13, $stock->left);
        $this->assertSame(5, $transaction->quantity);
        $this->assertSame(ProductStockTransactionType::Receiving, $transaction->type);
        $this->assertDatabaseHas('product_stock_transactions', [
            'id' => $transaction->id,
            'product_stock_id' => $stock->id,
            'quantity' => 5,
            'type' => 'receiving',
        ]);
    }

    public function test_sold_decreases_left_and_increases_sold(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 10,
            'sold' => 2,
        ]);

        $stock->recordTransaction(-3, ProductStockTransactionType::Sold);

        $stock->refresh();

        $this->assertSame(10, $stock->quantity);
        $this->assertSame(5, $stock->sold);
        $this->assertSame(5, $stock->left);
    }

    public function test_manual_adjustment_can_increase_or_decrease_quantity(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 10,
            'sold' => 1,
        ]);

        $stock->recordTransaction(4, ProductStockTransactionType::Manually);
        $stock->recordTransaction(-2, ProductStockTransactionType::Manually);

        $stock->refresh();

        $this->assertSame(12, $stock->quantity);
        $this->assertSame(1, $stock->sold);
        $this->assertSame(11, $stock->left);
        $this->assertSame(2, $stock->transactions()->count());
    }

    public function test_sequential_transactions_accumulate_on_the_same_stock(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 0,
            'sold' => 0,
        ]);

        $stock->recordTransaction(8, ProductStockTransactionType::Receiving);
        $stock->recordTransaction(-3, ProductStockTransactionType::Sold);
        $stock->recordTransaction(-1, ProductStockTransactionType::Manually);

        $stock->refresh();

        $this->assertSame(7, $stock->quantity);
        $this->assertSame(3, $stock->sold);
        $this->assertSame(4, $stock->left);
    }

    public function test_zero_quantity_is_rejected_and_stock_is_unchanged(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 6,
            'sold' => 1,
        ]);

        try {
            $stock->recordTransaction(0, ProductStockTransactionType::Manually);
            $this->fail('Zero quantity should be rejected.');
        } catch (InvalidArgumentException) {
        }

        $stock->refresh();

        $this->assertSame(6, $stock->quantity);
        $this->assertSame(1, $stock->sold);
        $this->assertSame(5, $stock->left);
        $this->assertSame(0, ProductStockTransaction::query()->count());
    }

    public function test_oversell_is_rejected_and_does_not_write_a_transaction(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 5,
            'sold' => 3,
        ]);

        try {
            $stock->recordTransaction(-3, ProductStockTransactionType::Sold);
            $this->fail('Oversell should be rejected.');
        } catch (InvalidArgumentException) {
        }

        $stock->refresh();

        $this->assertSame(5, $stock->quantity);
        $this->assertSame(3, $stock->sold);
        $this->assertSame(2, $stock->left);
        $this->assertSame(0, ProductStockTransaction::query()->count());
    }

    public function test_manual_write_off_cannot_drop_left_below_zero(): void
    {
        $stock = ProductStock::factory()->create([
            'quantity' => 4,
            'sold' => 1,
        ]);

        try {
            $stock->recordTransaction(-4, ProductStockTransactionType::Manually);
            $this->fail('Write-off below remaining stock should be rejected.');
        } catch (InvalidArgumentException) {
        }

        $stock->refresh();

        $this->assertSame(4, $stock->quantity);
        $this->assertSame(1, $stock->sold);
        $this->assertSame(3, $stock->left);
        $this->assertSame(0, ProductStockTransaction::query()->count());
    }

    public function test_product_stock_with_transactions_cannot_be_deleted(): void
    {
        $stock = ProductStock::factory()->create();
        $stock->recordTransaction(2, ProductStockTransactionType::Receiving);

        $this->expectException(QueryException::class);

        $stock->delete();
    }
}
