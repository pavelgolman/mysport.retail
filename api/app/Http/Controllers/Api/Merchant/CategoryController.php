<?php

namespace App\Http\Controllers\Api\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreCategoryRequest;
use App\Http\Requests\Merchant\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\Store;
use App\Support\MerchantStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class CategoryController extends Controller
{
    public function index(Request $request, Store $store): JsonResponse
    {
        MerchantStore::authorize($store);

        $categories = $store->categories()
            ->with(['parent', 'mainMedia', 'media'])
            ->when($request->filled('q'), function ($query) use ($request): void {
                $q = '%'.$request->string('q')->trim().'%';
                $query->where('name', 'like', $q);
            })
            ->orderBy('id')
            ->paginate($this->perPage($request));

        return response()->json([
            'data' => CategoryResource::collection($categories->getCollection()),
            'current_page' => $categories->currentPage(),
            'last_page' => $categories->lastPage(),
            'per_page' => $categories->perPage(),
            'total' => $categories->total(),
        ]);
    }

    public function store(StoreCategoryRequest $request, Store $store): JsonResponse
    {
        $category = $store->categories()->create($request->safe()->only(['name', 'parent_id']));

        return CategoryResource::make($category->load(['parent', 'mainMedia', 'media']))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Store $store, Category $category): CategoryResource
    {
        MerchantStore::authorizeOwned($store, $category);

        return CategoryResource::make($category->load(['parent', 'mainMedia', 'media']));
    }

    public function update(UpdateCategoryRequest $request, Store $store, Category $category): CategoryResource
    {
        $category->update($request->safe()->only(['name', 'parent_id', 'main_media_id']));

        return CategoryResource::make($category->refresh()->load(['parent', 'mainMedia', 'media']));
    }

    public function destroy(Store $store, Category $category): JsonResponse|Response
    {
        MerchantStore::authorizeOwned($store, $category);

        if ($category->children()->exists()) {
            return response()->json([
                'message' => 'Category has child categories and cannot be deleted.',
            ], 422);
        }

        $category->clearMediaCollection('photos');
        $category->delete();

        return response()->noContent();
    }

    private function perPage(Request $request): int
    {
        return max(1, min($request->integer('limit', 15), 100));
    }
}
