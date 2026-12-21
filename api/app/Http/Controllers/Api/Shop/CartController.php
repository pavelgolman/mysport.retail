<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Requests\Shop\StoreCartItemRequest;
use App\Http\Requests\Shop\UpdateCartItemRequest;
use App\Models\CartItem;
use App\Models\Product;
use App\Support\ShopCart;
use App\Support\ShopContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class CartController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $cart = ShopCart::for($shop->customer, $shop);

        return response()->json(ShopCart::payload($cart, $shop, $request));
    }

    public function store(StoreCartItemRequest $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $product = Product::query()
            ->where('store_id', $shop->store->id)
            ->where('is_active', true)
            ->with('stocks')
            ->findOrFail($request->integer('product_id'));

        $cart = ShopCart::for($shop->customer, $shop);
        ShopCart::add(
            $cart,
            $product,
            $request->filled('product_stock_id') ? $request->integer('product_stock_id') : null,
            $request->integer('quantity', 1),
        );

        return response()->json(ShopCart::payload($cart->refresh(), $shop, $request), 201);
    }

    public function update(UpdateCartItemRequest $request, CartItem $item): JsonResponse
    {
        $shop = ShopContext::from($request);
        $cart = ShopCart::for($shop->customer, $shop);
        abort_unless((int) $item->cart_id === (int) $cart->id, 404);

        $item->load('stock');
        $quantity = $request->integer('quantity');

        if ($item->stock && $item->stock->left < $quantity) {
            return response()->json([
                'message' => 'Not enough stock for this product.',
                'errors' => ['quantity' => ['Not enough stock for this product.']],
            ], 422);
        }

        $item->update(['quantity' => $quantity]);

        return response()->json(ShopCart::payload($cart->refresh(), $shop, $request));
    }

    public function destroy(Request $request, CartItem $item): JsonResponse
    {
        $shop = ShopContext::from($request);
        $cart = ShopCart::for($shop->customer, $shop);
        abort_unless((int) $item->cart_id === (int) $cart->id, 404);

        $item->delete();

        return response()->json(ShopCart::payload($cart->refresh(), $shop, $request));
    }

    public function clear(Request $request): Response
    {
        $shop = ShopContext::from($request);
        $cart = ShopCart::for($shop->customer, $shop);
        $cart->items()->delete();

        return response()->noContent();
    }
}
