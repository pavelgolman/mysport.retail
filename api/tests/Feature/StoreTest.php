<?php

namespace Tests\Feature;

use App\Models\Merchant;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreTest extends TestCase
{
    use RefreshDatabase;

    public function test_merchant_has_many_stores(): void
    {
        $merchant = Merchant::factory()->create();
        $other = Merchant::factory()->create();

        $first = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => 'one.example',
            'name' => 'First',
        ]);
        $second = Store::factory()->create([
            'merchant_id' => $merchant->id,
            'domain' => 'two.example',
            'name' => 'Second',
        ]);
        Store::factory()->create([
            'merchant_id' => $other->id,
            'domain' => 'other.example',
        ]);

        $this->assertTrue($first->merchant->is($merchant));
        $this->assertEqualsCanonicalizing(
            [$first->id, $second->id],
            $merchant->stores()->pluck('id')->all(),
        );
    }

    public function test_merchant_with_store_cannot_be_deleted(): void
    {
        $store = Store::factory()->create();

        $this->artisan('merchants', [
            'action' => 'delete',
            'id' => $store->merchant_id,
            '--force' => true,
        ])->assertFailed();

        $this->assertDatabaseHas('merchants', [
            'id' => $store->merchant_id,
        ]);
    }
}
