<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Resources\ShopProductResource;
use App\Support\HomeBlocks;
use App\Support\ShopContext;
use App\Support\ShopThemes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);
        $resolved = HomeBlocks::resolve($shop->store);
        $blocks = [];

        foreach ($resolved as $key => $products) {
            $blocks[$key] = ShopProductResource::collection($products)->resolve();
        }

        return response()->json([
            'theme' => ShopThemes::resolve($shop->store->theme),
            'blocks' => $blocks,
        ]);
    }
}
