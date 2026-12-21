<?php

use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\Merchant\CategoryController;
use App\Http\Controllers\Api\Merchant\CategoryPhotoController;
use App\Http\Controllers\Api\Merchant\DashboardController;
use App\Http\Controllers\Api\Merchant\ProductController;
use App\Http\Controllers\Api\Merchant\ProductPhotoController;
use App\Http\Controllers\Api\Merchant\StoreController;
use Illuminate\Support\Facades\Route;

Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('auth/refresh', [AuthController::class, 'refresh'])->middleware('throttle:login');

Route::middleware(['auth:merchant', 'active'])->group(function (): void {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('dashboard', DashboardController::class);

    Route::get('stores', [StoreController::class, 'index']);

    Route::apiResource('stores.categories', CategoryController::class)->scoped();
    Route::post('stores/{store}/categories/{category}/photos', [CategoryPhotoController::class, 'store']);
    Route::delete('stores/{store}/categories/{category}/photos/{photo}', [CategoryPhotoController::class, 'destroy']);

    Route::apiResource('stores.products', ProductController::class)->scoped();
    Route::post('stores/{store}/products/{product}/photos', [ProductPhotoController::class, 'store']);
    Route::delete('stores/{store}/products/{product}/photos/{photo}', [ProductPhotoController::class, 'destroy']);
});
