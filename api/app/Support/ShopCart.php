<?php

namespace App\Support;

use App\Http\Resources\ShopProductResource;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Customer;
use App\Models\Product;
use App\Models\ProductStock;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ShopCart
{
    public static function for(Customer $customer, ShopContext $shop): Cart
    {
        return Cart::query()->firstOrCreate(
            ['customer_id' => $customer->id],
            ['store_id' => $shop->store->id],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public static function payload(Cart $cart, ShopContext $shop, Request $request): array
    {
        $cart->load([
            'items.product.mainMedia',
            'items.product.media',
            'items.product.categories.mainMedia',
            'items.product.stocks',
            'items.stock',
        ]);

        $items = $cart->items->map(function (CartItem $item) use ($request) {
            $price = $item->stock?->price ?? $item->product->stocks->min('price') ?? 0;
            $quantity = (int) $item->quantity;
            $line = (float) $price * $quantity;

            return [
                'id' => $item->id,
                'quantity' => $quantity,
                'price' => number_format((float) $price, 2, '.', ''),
                'total' => number_format($line, 2, '.', ''),
                'stock' => $item->stock ? [
                    'id' => $item->stock->id,
                    'color' => $item->stock->color,
                    'size' => $item->stock->size,
                    'left' => (int) $item->stock->left,
                ] : null,
                'product' => ShopProductResource::make($item->product)->resolve($request),
            ];
        })->values();

        $subtotal = $items->sum(fn (array $item) => (float) $item['total']);

        return [
            'id' => $cart->id,
            'count' => (int) $cart->items->sum('quantity'),
            'subtotal' => number_format($subtotal, 2, '.', ''),
            'currency' => $shop->currency(),
            'items' => $items,
        ];
    }

    public static function add(Cart $cart, Product $product, ?int $stockId, int $quantity): CartItem
    {
        $stock = self::resolveStock($product, $stockId);

        if ($stock !== null && $stock->left < $quantity) {
            throw ValidationException::withMessages([
                'quantity' => ['Not enough stock for this product.'],
            ]);
        }

        $item = $cart->items()
            ->where('product_id', $product->id)
            ->where('product_stock_id', $stock?->id)
            ->first();

        if ($item) {
            $next = $item->quantity + $quantity;
            if ($stock !== null && $stock->left < $next) {
                throw ValidationException::withMessages([
                    'quantity' => ['Not enough stock for this product.'],
                ]);
            }
            $item->update(['quantity' => $next]);

            return $item->refresh();
        }

        return $cart->items()->create([
            'product_id' => $product->id,
            'product_stock_id' => $stock?->id,
            'quantity' => $quantity,
        ]);
    }

    public static function resolveStock(Product $product, ?int $stockId): ?ProductStock
    {
        $product->loadMissing('stocks');

        if ($stockId !== null) {
            $stock = $product->stocks->firstWhere('id', $stockId);
            abort_if($stock === null, 422, 'Stock does not belong to this product.');

            return $stock;
        }

        return $product->stocks
            ->filter(fn (ProductStock $stock) => (int) $stock->left > 0)
            ->sortBy('price')
            ->first()
            ?? $product->stocks->sortBy('price')->first();
    }
}
