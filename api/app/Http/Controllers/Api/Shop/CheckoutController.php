<?php

namespace App\Http\Controllers\Api\Shop;

use App\Enums\ProductStockTransactionType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Shop\CheckoutRequest;
use App\Models\Customer;
use App\Models\Order;
use App\Support\ShopCart;
use App\Support\ShopContext;
use App\Support\StoreDelivery;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function __invoke(CheckoutRequest $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $shop->store->loadMissing(['contact', 'contacts', 'deliverySettings']);
        $cart = ShopCart::for($shop->customer, $shop);
        $cart->load(['items.product.stocks', 'items.stock']);

        if ($cart->items->isEmpty()) {
            throw ValidationException::withMessages([
                'cart' => ['Cart is empty.'],
            ]);
        }

        $order = DB::transaction(function () use ($request, $shop, $cart): Order {
            $customer = $this->resolveBuyer($request, $shop);

            $order = Order::query()->create([
                'merchant_id' => $shop->merchant->id,
                'store_id' => $shop->store->id,
                'customer_id' => $customer->id,
                'name' => $request->validated('name'),
                'email' => $request->validated('email'),
                'phone' => $request->validated('phone'),
                'currency' => $shop->currency(),
                'total' => 0,
                'status' => 'new',
            ]);

            $total = 0;

            foreach ($cart->items as $item) {
                $stock = $item->stock ?? ShopCart::resolveStock($item->product, $item->product_stock_id);
                $price = (float) ($stock?->price ?? 0);

                if ($stock !== null) {
                    if ($stock->left < $item->quantity) {
                        throw ValidationException::withMessages([
                            'cart' => ['Not enough stock for '.$item->product->name.'.'],
                        ]);
                    }

                    $stock->recordTransaction(-1 * (int) $item->quantity, ProductStockTransactionType::Sold);
                }

                $line = $price * (int) $item->quantity;
                $total += $line;

                $order->items()->create([
                    'product_id' => $item->product_id,
                    'product_stock_id' => $stock?->id,
                    'name' => $item->product->name,
                    'quantity' => $item->quantity,
                    'price' => $price,
                    'total' => $line,
                ]);
            }

            $order->update(['total' => $total]);

            $delivery = StoreDelivery::snapshot($shop->store, $request->validated());

            if ($delivery !== null) {
                $order->delivery()->create($delivery);
            }

            $cart->items()->delete();

            return $order->load(['items', 'delivery']);
        });

        return response()->json([
            'id' => $order->id,
            'status' => $order->status,
            'currency' => $order->currency,
            'total' => number_format((float) $order->total, 2, '.', ''),
            'delivery' => $order->delivery?->toSnapshotArray(),
            'items' => $order->items->map(fn ($item) => [
                'name' => $item->name,
                'quantity' => $item->quantity,
                'price' => number_format((float) $item->price, 2, '.', ''),
                'total' => number_format((float) $item->total, 2, '.', ''),
            ])->values(),
        ], 201);
    }

    private function resolveBuyer(CheckoutRequest $request, ShopContext $shop): Customer
    {
        $email = $request->validated('email');
        $customer = $shop->customer;

        if (is_string($email) && $email !== '' && $customer->telegram_id === null) {
            $existing = Customer::query()
                ->where('merchant_id', $shop->merchant->id)
                ->where('email', $email)
                ->first();

            if ($existing) {
                $existing->fill([
                    'name' => $request->validated('name'),
                    'phone' => $request->validated('phone') ?: $existing->phone,
                ])->save();

                return $existing;
            }
        }

        $customer->fill([
            'name' => $request->validated('name'),
            'email' => is_string($email) && $email !== '' ? $email : $customer->email,
            'phone' => $request->validated('phone') ?: $customer->phone,
        ])->save();

        return $customer;
    }
}
