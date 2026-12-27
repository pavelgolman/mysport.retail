<?php

use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Merchant\AiSettingsController;
use App\Http\Controllers\Api\Merchant\CategoryController;
use App\Http\Controllers\Api\Merchant\CategoryPhotoController;
use App\Http\Controllers\Api\Merchant\CustomerController;
use App\Http\Controllers\Api\Merchant\DashboardController;
use App\Http\Controllers\Api\Merchant\HomeController;
use App\Http\Controllers\Api\Merchant\OrderController;
use App\Http\Controllers\Api\Merchant\ProductController;
use App\Http\Controllers\Api\Merchant\ProductPhotoController;
use App\Http\Controllers\Api\Merchant\ProductStockController;
use App\Http\Controllers\Api\Merchant\SiteController;
use App\Http\Controllers\Api\Merchant\StoreController;
use App\Http\Controllers\Api\Merchant\TelegramAuthController;
use App\Http\Controllers\Api\Merchant\WarehouseController;
use App\Http\Controllers\Api\Merchant\WarehouseLogoController;
use Illuminate\Support\Facades\Route;

Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('auth/refresh', [AuthController::class, 'refresh'])->middleware('throttle:login');
Route::post('auth/telegram', TelegramAuthController::class)->middleware('throttle:login');

Route::middleware(['auth:merchant', 'active'])->group(function (): void {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('dashboard', DashboardController::class);
    Route::get('orders', [OrderController::class, 'index']);
    Route::get('orders/{order}', [OrderController::class, 'show']);
    Route::patch('orders/{order}', [OrderController::class, 'update']);
    Route::get('customers', [CustomerController::class, 'index']);
    Route::get('customers/{customer}', [CustomerController::class, 'show']);

    Route::get('stores', [StoreController::class, 'index']);
    Route::get('stores/{store}', [StoreController::class, 'show']);
    Route::put('stores/{store}', [StoreController::class, 'update']);
    Route::get('stores/{store}/home', [HomeController::class, 'show']);
    Route::put('stores/{store}/home', [HomeController::class, 'update']);
    Route::get('site', [SiteController::class, 'show']);
    Route::put('site', [SiteController::class, 'update']);
    Route::get('ai', [AiSettingsController::class, 'show']);
    Route::put('ai', [AiSettingsController::class, 'update']);
    Route::post('ai/index', [AiSettingsController::class, 'index']);

    Route::apiResource('stores.categories', CategoryController::class)->scoped();
    Route::post('stores/{store}/categories/{category}/photos', [CategoryPhotoController::class, 'store']);
    Route::delete('stores/{store}/categories/{category}/photos/{photo}', [CategoryPhotoController::class, 'destroy']);

    Route::apiResource('stores.products', ProductController::class)->scoped();
    Route::post('stores/{store}/products/{product}/photos', [ProductPhotoController::class, 'store']);
    Route::delete('stores/{store}/products/{product}/photos/{photo}', [ProductPhotoController::class, 'destroy']);
    Route::apiResource('stores.products.stocks', ProductStockController::class)->scoped();

    Route::apiResource('stores.warehouses', WarehouseController::class)->scoped();
    Route::post('stores/{store}/warehouses/{warehouse}/logo', [WarehouseLogoController::class, 'store']);
    Route::delete('stores/{store}/warehouses/{warehouse}/logo', [WarehouseLogoController::class, 'destroy']);
});
