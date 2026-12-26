<?php

use App\Http\Controllers\Api\Shop\AuthController;
use App\Http\Controllers\Api\Shop\BootstrapController;
use App\Http\Controllers\Api\Shop\CartController;
use App\Http\Controllers\Api\Shop\CategoryController;
use App\Http\Controllers\Api\Shop\CheckoutController;
use App\Http\Controllers\Api\Shop\CompareController;
use App\Http\Controllers\Api\Shop\DeliveryController;
use App\Http\Controllers\Api\Shop\HomeController;
use App\Http\Controllers\Api\Shop\OrderController;
use App\Http\Controllers\Api\Shop\ProductController;
use App\Http\Controllers\Api\Shop\WishlistController;
use Illuminate\Support\Facades\Route;

Route::get('/', [BootstrapController::class, 'show']);
Route::get('/home', HomeController::class);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/filters', [ProductController::class, 'filters']);
Route::get('/products/{product}', [ProductController::class, 'show']);
Route::get('/delivery', [DeliveryController::class, 'show']);
Route::get('/delivery/{method}/cities', [DeliveryController::class, 'cities'])->middleware('throttle:60,1');
Route::get('/delivery/{method}/points', [DeliveryController::class, 'points'])->middleware('throttle:60,1');

Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:login');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('/auth/telegram', [AuthController::class, 'telegram'])->middleware('throttle:login');
Route::post('/session', [BootstrapController::class, 'session']);

Route::middleware('shop.customer')->group(function (): void {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::get('/cart', [CartController::class, 'show']);
    Route::post('/cart/items', [CartController::class, 'store']);
    Route::patch('/cart/items/{item}', [CartController::class, 'update']);
    Route::delete('/cart/items/{item}', [CartController::class, 'destroy']);
    Route::delete('/cart', [CartController::class, 'clear']);

    Route::get('/wishlist', [WishlistController::class, 'index']);
    Route::post('/wishlist', [WishlistController::class, 'store']);
    Route::delete('/wishlist/{product}', [WishlistController::class, 'destroy']);

    Route::get('/compare', [CompareController::class, 'index']);
    Route::post('/compare', [CompareController::class, 'store']);
    Route::delete('/compare/{product}', [CompareController::class, 'destroy']);

    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);

    Route::post('/checkout', CheckoutController::class);
});
