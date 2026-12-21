<?php

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\MerchantController;
use App\Http\Controllers\Api\Admin\MerchantUserController;
use App\Http\Controllers\Api\Admin\StoreController;
use App\Http\Controllers\Api\Auth\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('auth/refresh', [AuthController::class, 'refresh'])->middleware('throttle:login');

Route::middleware(['auth:admin', 'active'])->group(function (): void {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('dashboard', DashboardController::class);

    Route::apiResource('merchants', MerchantController::class);
    Route::apiResource('stores', StoreController::class);
    Route::apiResource('merchant-users', MerchantUserController::class);
});
