<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\UpdateHomeRequest;
use App\Http\Resources\ProductResource;
use App\Models\Store;
use App\Support\HomeBlocks;
use App\Support\MerchantStore;
use App\Support\ShopThemes;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    public function show(Store $store): JsonResponse
    {
        MerchantStore::authorize($store);

        return response()->json($this->payload($store));
    }

    public function update(UpdateHomeRequest $request, Store $store): JsonResponse
    {
        MerchantStore::authorize($store);

        $theme = ShopThemes::resolve($store->theme);
        $blocks = HomeBlocks::sanitize($request->validated('blocks'), $theme);

        $store->update(['home_blocks' => $blocks]);

        return response()->json($this->payload($store->refresh()));
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Store $store): array
    {
        $theme = ShopThemes::resolve($store->theme);
        $stored = HomeBlocks::stored($store);
        $blocks = [];

        foreach (HomeBlocks::keysForTheme($theme) as $key) {
            $ids = $stored[$key];
            $products = HomeBlocks::merchantProducts($store, $ids);
            $existingIds = $products->pluck('id')->all();

            $blocks[] = [
                'key' => $key,
                'limit' => HomeBlocks::limit($key),
                'product_ids' => $existingIds,
                'products' => ProductResource::collection($products)->resolve(),
            ];
        }

        return [
            'theme' => $theme,
            'blocks' => $blocks,
        ];
    }
}
