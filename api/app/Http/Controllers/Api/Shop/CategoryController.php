<?php

namespace App\Http\Controllers\Api\Shop;

use App\Http\Controllers\Controller;
use App\Http\Resources\ShopCategoryResource;
use App\Support\ShopContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $shop = ShopContext::from($request);

        $categories = $shop->store->categories()
            ->with('mainMedia')
            ->orderBy('name')
            ->get(['id', 'name', 'parent_id', 'store_id', 'main_media_id']);

        return response()->json([
            'data' => ShopCategoryResource::collection($categories),
        ]);
    }
}
